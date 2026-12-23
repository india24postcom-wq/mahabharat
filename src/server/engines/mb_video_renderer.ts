import { execFile } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { config } from '../config';
import type { AppDb } from '../db/app_db';
import {
  MB_MOOD_THEMES,
  applyVisualMatchingToScenes,
  splitCaptionIntoBeats,
  type MBNarrationStyleId,
  type MBScriptBlueprint,
  type MBVoiceId,
} from '../../shared/mbRahasyaTypes';
import {
  buildEasedKenBurnsFilter,
  buildStaticLoopFilter,
  computeRenderJobProgress,
  mapToXfadeTransition,
} from './mb_render_plan';
import {
  createSilentStereoWav,
  masterVoiceToWav,
  mixFullVideoSoundtrack,
  probeAudioDurationSec,
  synthesizeMbSceneVoice,
} from './mb_audio_engine';
import {
  listMbVisualAssets,
  renderMbArtBackdropPng,
  renderMbCaptionBeatPng,
  renderMbChromeOverlayPng,
  renderMbDepthMaskPng,
  renderMbEmberTilePng,
  renderMbLightLeakPng,
  renderMbParallaxBgPng,
  resolveMbAssetDiskPath,
} from '../services/mb_visual_service';

const execFileAsync = promisify(execFile);
const FFMPEG_EXEC_OPTS = { maxBuffer: 12 * 1024 * 1024, timeout: 180_000 };

export interface RenderMbVideoResult {
  renderJobId: string;
  outputPath: string;
  fileName: string;
  durationSec: number;
  sizeBytes: number;
  voiceProviderUsed: string;
  voiceName: string;
  fallbackUsed: boolean;
  warnings: string[];
  musicEnabled: boolean;
  sfxEnabled: boolean;
  sceneCount: number;
}

/**
 * Renders a studio-grade 9:16 MB Rahasya short video MP4:
 * - True dual-plane cosine-eased 2.5D Ken Burns parallax (slow soft depth background + sharp feathered foreground hero)
 * - Seam-free double-height dual-layer rising embers & bokeh dust (zero loop gap)
 * - Volumetric golden god-ray light leak on hook & reveal beats
 * - Locked Reels/Shorts safe-zone chrome + kinetic phrase-by-phrase animated captions
 * - Gemini 3.8 Flash TTS Narration Mode (Google AI Studio-style human acting) OR free hi-IN Neural TTS OR custom upload
 * - Broadcast vocal mastering (-15 LUFS) + sidechain-ducked procedural epic drone + hook/reveal SFX
 */
export async function renderMbRahasyaVideo(
  db: AppDb,
  params: {
    jobId?: string;
    scriptId: number;
    blueprint: MBScriptBlueprint;
    voiceProvider?: MBVoiceId;
    narrationStyle?: MBNarrationStyleId;
    customStylePrompt?: string;
    customVoicePath?: string | null;
    musicEnabled?: boolean;
    musicVolume?: number; // 0..1
    sfxEnabled?: boolean;
    brandWordmark?: string;
    brandHandle?: string;
    brandGroupId?: number | null;
  }
): Promise<RenderMbVideoResult> {
  fs.mkdirSync(config.generatedDir, { recursive: true });
  fs.mkdirSync(config.temporaryDir, { recursive: true });

  const jobId =
    params.jobId && /^[a-zA-Z0-9._-]+$/.test(params.jobId)
      ? params.jobId
      : `mb_vid_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const workDir = path.join(config.temporaryDir, jobId);
  fs.mkdirSync(workDir, { recursive: true });

  const fps = 24;
  const xfadeDur = 0.42;
  const preferredProvider: MBVoiceId = params.voiceProvider || 'edge_neural_madhur';
  const musicEnabled = params.musicEnabled !== false;
  const musicVolume = typeof params.musicVolume === 'number' ? Math.max(0, Math.min(1, params.musicVolume)) : 0.45;
  const sfxEnabled = params.sfxEnabled !== false;

  const allAssets = await listMbVisualAssets(db);
  const matchedScenes = applyVisualMatchingToScenes(params.blueprint.scenes, params.blueprint.epic, allAssets);

  if (matchedScenes.length === 0) {
    throw new Error('Script has no scenes to render.');
  }

  const manifestJson = JSON.stringify({
    scriptId: params.scriptId,
    title: params.blueprint.title,
    epic: params.blueprint.epic,
    pillar: params.blueprint.pillar,
    hookMood: params.blueprint.hookMood,
    voiceProvider: preferredProvider,
    narrationStyle: params.narrationStyle || 'epic_mystery',
    brandGroupId: params.brandGroupId ?? null,
  });

  await db.run(
    `INSERT INTO render_jobs (
       job_id, job_type, status, progress, format, theme, input_manifest,
       brand_group_id, generation_source, generation_reason, started_at
     ) VALUES (?, 'mb_rahasya_video', 'RUNNING', 5, 'vertical', ?, ?::jsonb, ?, 'mb_rahasya_studio', ?, NOW())
     ON CONFLICT (job_id) DO UPDATE SET
       status = 'RUNNING',
       progress = GREATEST(render_jobs.progress, 5),
       theme = EXCLUDED.theme,
       input_manifest = EXCLUDED.input_manifest,
       started_at = COALESCE(render_jobs.started_at, NOW()),
       error_message = NULL`,
    jobId,
    params.blueprint.themeId,
    manifestJson,
    params.brandGroupId ?? null,
    `MB Rahasya: ${params.blueprint.title}`
  );

  const warnings: string[] = [];
  let voiceProviderUsed = preferredProvider as string;
  let voiceName = preferredProvider === 'edge_neural_swara' ? 'hi-IN-SwaraNeural' : 'hi-IN-MadhurNeural';
  let fallbackUsed = false;

  const useCustomVoice = Boolean(params.customVoicePath && fs.existsSync(params.customVoicePath));
  const clipPaths: string[] = [];
  const sceneDurations: number[] = [];
  const sceneStarts: Array<{ startSec: number; role: (typeof matchedScenes)[number]['role']; hookShift: boolean }> = [];

  try {
    // 1. Prepare continuous narration voice track (custom upload OR Gemini 3.8 Narration Mode OR free Edge Hindi Neural)
    const continuousVoiceWav = path.join(workDir, 'voice_full.wav');
    let totalVoiceDur = 0;

    if (useCustomVoice && params.customVoicePath) {
      await masterVoiceToWav(params.customVoicePath, continuousVoiceWav);
      totalVoiceDur = (await probeAudioDurationSec(continuousVoiceWav)) || 30;
      voiceProviderUsed = 'custom_upload';
      voiceName = path.basename(params.customVoicePath);

      const weightSum = matchedScenes.reduce((acc, s) => acc + Math.max(3, s.durationSec || 7), 0);
      for (let i = 0; i < matchedScenes.length; i++) {
        const share = Math.max(3, matchedScenes[i].durationSec || 7) / weightSum;
        const baseDur = Math.max(2.6, totalVoiceDur * share);
        sceneDurations.push(baseDur + (i < matchedScenes.length - 1 ? xfadeDur : 0.6));
      }
      await db.run(`UPDATE render_jobs SET progress = 25 WHERE job_id = ?`, jobId);
    } else {
      const voiceSegments: string[] = [];
      const activeHook = params.blueprint.hooks[params.blueprint.selectedHookIndex] || params.blueprint.hooks[0];

      for (let i = 0; i < matchedScenes.length; i++) {
        const scene = matchedScenes[i];
        const spokenText =
          i === 0
            ? (activeHook?.spokenDevanagari || scene.narrationDevanagari || activeHook?.spokenLine || scene.narrationLine || scene.onScreenCaption || '').trim()
            : (scene.narrationDevanagari || scene.narrationLine || scene.onScreenCaption || '').trim();

        const synth = await synthesizeMbSceneVoice({
          text: spokenText,
          preferredProvider,
          role: scene.role,
          narrationStyle: params.narrationStyle,
          customStylePrompt: params.customStylePrompt,
          workDir,
          fileStem: `vox_${i}`,
        });

        voiceProviderUsed = synth.providerUsed;
        voiceName = synth.voiceName;
        if (synth.fallbackUsed) fallbackUsed = true;
        if (synth.warning && !warnings.includes(synth.warning)) warnings.push(synth.warning);

        const tailPadSec =
          i === matchedScenes.length - 1
            ? 0.9
            : scene.role === 'reveal' || scene.role === 'twist' || i === 0
              ? 0.48
              : 0.28;
        const padWav = path.join(workDir, `pad_${i}.wav`);
        await createSilentStereoWav(padWav, tailPadSec);

        voiceSegments.push(synth.wavPath, padWav);
        const beatClipDur = Math.max(2.8, synth.durationSec + tailPadSec + (i < matchedScenes.length - 1 ? xfadeDur : 0));
        sceneDurations.push(beatClipDur);

        const prog = computeRenderJobProgress('voice', i + 1, matchedScenes.length);
        await db.run(`UPDATE render_jobs SET progress = ? WHERE job_id = ?`, prog, jobId);
      }

      const voxConcatTxt = path.join(workDir, 'vox_concat.txt');
      fs.writeFileSync(
        voxConcatTxt,
        voiceSegments.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'),
        'utf-8'
      );
      await execFileAsync(
        'ffmpeg',
        [
          '-y',
          '-v',
          'error',
          '-f',
          'concat',
          '-safe',
          '0',
          '-i',
          voxConcatTxt,
          '-c:a',
          'pcm_s16le',
          continuousVoiceWav,
        ],
        FFMPEG_EXEC_OPTS
      );
      totalVoiceDur = (await probeAudioDurationSec(continuousVoiceWav)) || sceneDurations.reduce((a, b) => a + b, 0);
    }

    // 2. Generate shared seamless double-height particle tiles, depth mask & volumetric light leak
    const theme = MB_MOOD_THEMES[params.blueprint.themeId] || MB_MOOD_THEMES.kurukshetra_ember;
    const embersFarPath = path.join(workDir, 'embers_far.png');
    const embersNearPath = path.join(workDir, 'embers_near.png');
    const depthMaskPath = path.join(workDir, 'depth_mask.png');
    const lightLeakPath = path.join(workDir, 'light_leak.png');

    const [embersFarBuf, embersNearBuf, depthMaskBuf, lightLeakBuf] = await Promise.all([
      renderMbEmberTilePng(1080, 1920, theme.particleColor, 11, 'far'),
      renderMbEmberTilePng(1080, 1920, theme.highlightColor, 29, 'near'),
      renderMbDepthMaskPng(1080, 1920),
      renderMbLightLeakPng(1080, 1920, theme.highlightColor),
    ]);
    fs.writeFileSync(embersFarPath, embersFarBuf);
    fs.writeFileSync(embersNearPath, embersNearBuf);
    fs.writeFileSync(depthMaskPath, depthMaskBuf);
    fs.writeFileSync(lightLeakPath, lightLeakBuf);

    // 3. Render each scene with TRUE dual-plane 2.5D Ken Burns parallax + kinetic phrase captions
    let runningStart = 0;
    for (let i = 0; i < matchedScenes.length; i++) {
      const scene = matchedScenes[i];
      const activeHook = params.blueprint.hooks[params.blueprint.selectedHookIndex] || params.blueprint.hooks[0];
      const displayCaption =
        i === 0 && activeHook?.onScreenText
          ? activeHook.onScreenText
          : (scene.onScreenCaption || scene.narrationLine || '').trim();
      const highlightWords =
        i === 0 && activeHook?.highlightWords?.length
          ? activeHook.highlightWords
          : scene.captionHighlightWords;

      const assetResolved =
        (scene.imageAssetId ? await resolveMbAssetDiskPath(db, scene.imageAssetId) : null) ||
        (scene.imageAssetKey ? await resolveMbAssetDiskPath(db, scene.imageAssetKey) : null) ||
        (allAssets[0] ? await resolveMbAssetDiskPath(db, allAssets[0].id) : null);

      if (!assetResolved) {
        throw new Error(`No visual painting available for scene ${i + 1}. Upload an image in Character Vault.`);
      }

      const dur = sceneDurations[i];
      const sceneTheme = scene.moodTheme || params.blueprint.themeId;
      const isHook = i === 0 || scene.role === 'hook';
      const isHeroAccent = isHook || scene.role === 'reveal' || scene.role === 'twist';
      sceneStarts.push({ startSec: runningStart, role: scene.role, hookShift: scene.hookShift });
      runningStart += Math.max(0.5, dur - (i < matchedScenes.length - 1 ? xfadeDur : 0));

      const bgPath = path.join(workDir, `bg_${i}.png`);
      const artPath = path.join(workDir, `art_${i}.png`);
      const chromePath = path.join(workDir, `chrome_${i}.png`);

      const captionBeats = splitCaptionIntoBeats(displayCaption, 5);
      const effectiveBeats = captionBeats.length > 0 ? captionBeats : [displayCaption || ' '];

      const [bgBuf, artBuf, chromeBuf, ...beatBufs] = await Promise.all([
        renderMbParallaxBgPng({
          assetPath: assetResolved.filePath,
          moodTheme: sceneTheme,
          width: 540,
          height: 960,
          oversample: 1.15,
        }),
        renderMbArtBackdropPng({
          assetPath: assetResolved.filePath,
          cropPreset: scene.cropPreset,
          moodTheme: sceneTheme,
          width: 1080,
          height: 1920,
          oversample: 1.2,
        }),
        renderMbChromeOverlayPng({
          sceneIndex: scene.sceneIndex,
          role: scene.role,
          epic: params.blueprint.epic,
          pillar: params.blueprint.pillar,
          themeId: sceneTheme,
          sceneCount: matchedScenes.length,
          width: 1080,
          height: 1920,
          brandWordmark: params.brandWordmark,
          brandHandle: params.brandHandle,
        }),
        ...effectiveBeats.map((beatText) =>
          renderMbCaptionBeatPng({
            text: beatText,
            highlightWords: highlightWords || [],
            themeId: sceneTheme,
            isHook,
            width: 1080,
            height: 1920,
          })
        ),
      ]);

      fs.writeFileSync(bgPath, bgBuf);
      fs.writeFileSync(artPath, artBuf);
      fs.writeFileSync(chromePath, chromeBuf);

      const beatPaths = beatBufs.map((buf, bi) => {
        const bp = path.join(workDir, `cap_${i}_${bi}.png`);
        fs.writeFileSync(bp, buf);
        return bp;
      });

      const clipPath = path.join(workDir, `clip_${i}.mp4`);
      const sceneFrames = Math.max(fps * 2, Math.round(dur * fps));
      const loopTail = buildStaticLoopFilter(sceneFrames, fps);
      const bgMotion = buildEasedKenBurnsFilter(scene.cameraMotion, dur, fps, 0.4, { width: 540, height: 960 });
      const fgMotion = buildEasedKenBurnsFilter(scene.cameraMotion, dur, fps, 1.0, { width: 1080, height: 1920 });

      const filterParts: string[] = [
        // Layer 0: Slower blurred deep atmosphere plane (rendered at 540x960 then bilinear upscaled for 4x speed)
        `[0:v]${bgMotion},scale=1080:1920:flags=bilinear,format=rgba[bg_plane]`,
        // Layer 1: Faster sharp hero painting plane feathered with radial focus mask for true 2.5D depth
        `[1:v]${fgMotion},format=rgba[fg_raw]`,
        `[2:v]format=gray,${loopTail}[dmask]`,
        `[fg_raw][dmask]alphamerge[fg_plane]`,
        `[bg_plane][fg_plane]overlay=0:0:shortest=1[scene_25d]`,
        // Layer 2 & 3: Vertically seamless dual-depth rising embers & foreground bokeh (decoded ONCE in memory!)
        `[3:v]format=rgba,${loopTail}[em_far]`,
        `[scene_25d][em_far]overlay=x='8*sin(t*0.75)':y='-mod(t*44,1920)':shortest=1[with_far]`,
        `[4:v]format=rgba,${loopTail}[em_near]`,
        `[with_far][em_near]overlay=x='16*sin(t*0.48+1.1)':y='-mod(t*82,1920)':shortest=1[with_near]`,
        // Layer 4: Subtle volumetric warm light leak (decoded & tinted ONCE before looping)
        `[5:v]format=rgba,colorchannelmixer=aa=${isHeroAccent ? '0.62' : '0.32'},${loopTail},fade=t=in:st=0:d=0.6:alpha=1[leak]`,
        `[with_near][leak]overlay=0:0:shortest=1[lit]`,
        // Layer 5: Locked razor-sharp brand chrome + scrims + progress hairline
        `[6:v]format=rgba,${loopTail}[chr]`,
        `[lit][chr]overlay=0:0:shortest=1[base_ov]`,
      ];

      // Layer 6+: Timed kinetic phrase-by-phrase animated caption beats (decoded ONCE before looping)
      const playableSpan = Math.max(1.2, dur - (i < matchedScenes.length - 1 ? xfadeDur : 0.25));
      const beatDur = playableSpan / beatPaths.length;
      let prevLabel = '[base_ov]';
      beatPaths.forEach((_bp, bi) => {
        const inputIdx = 7 + bi;
        const tStart = Math.max(0.04, bi * beatDur);
        const tEnd = bi === beatPaths.length - 1 ? dur : (bi + 1) * beatDur + 0.08;
        const fadeOutStart = Math.max(tStart + 0.2, tEnd - 0.2);
        const capLabel = `[cap_${bi}]`;
        const outLabel = bi === beatPaths.length - 1 ? '[outv]' : `[cstep_${bi}]`;
        const fadeParts =
          bi === beatPaths.length - 1
            ? `fade=t=in:st=${tStart.toFixed(2)}:d=0.26:alpha=1`
            : `fade=t=in:st=${tStart.toFixed(2)}:d=0.24:alpha=1,fade=t=out:st=${fadeOutStart.toFixed(2)}:d=0.20:alpha=1`;
        filterParts.push(`[${inputIdx}:v]format=rgba,${loopTail},${fadeParts}${capLabel}`);
        filterParts.push(
          `${prevLabel}${capLabel}overlay=0:0:enable='between(t,${tStart.toFixed(2)},${tEnd.toFixed(2)})':shortest=1${bi === beatPaths.length - 1 ? ',format=yuv420p' : ''}${outLabel}`
        );
        prevLabel = outLabel;
      });

      const ffmpegInputs = [
        // Single-decode inputs: zoompan generates frames on [0,1]; loop= filters loop [2..N] in RAM
        '-i', bgPath,
        '-i', artPath,
        '-i', depthMaskPath,
        '-i', embersFarPath,
        '-i', embersNearPath,
        '-i', lightLeakPath,
        '-i', chromePath,
        ...beatPaths.flatMap((bp) => ['-i', bp]),
      ];

      await execFileAsync(
        'ffmpeg',
        [
          '-y',
          '-v',
          'error',
          '-threads',
          '0',
          ...ffmpegInputs,
          '-filter_complex',
          filterParts.join(';'),
          '-map',
          '[outv]',
          '-c:v',
          'libx264',
          '-preset',
          'ultrafast',
          '-crf',
          '17',
          '-r',
          String(fps),
          '-t',
          dur.toFixed(2),
          '-an',
          clipPath,
        ],
        FFMPEG_EXEC_OPTS
      );

      for (const tmpImg of [bgPath, artPath, chromePath, ...beatPaths]) {
        try {
          fs.unlinkSync(tmpImg);
        } catch {
          // ignore per-scene cleanup error
        }
      }

      clipPaths.push(clipPath);
      const prog = computeRenderJobProgress('scene', i + 1, matchedScenes.length);
      await db.run(`UPDATE render_jobs SET progress = ? WHERE job_id = ?`, prog, jobId);
    }

    // 4. Chain real FFmpeg xfade transitions across all scenes
    const videoOnlyPath = path.join(workDir, 'video_xfade.mp4');
    if (clipPaths.length === 1) {
      fs.copyFileSync(clipPaths[0], videoOnlyPath);
    } else {
      const inputs = clipPaths.flatMap((p) => ['-i', p]);
      const parts: string[] = [];
      let prevLabel = '[0:v]';
      let offset = Math.max(0.5, sceneDurations[0] - xfadeDur);
      for (let i = 1; i < clipPaths.length; i++) {
        const trans = mapToXfadeTransition(matchedScenes[i].transition, matchedScenes[i].hookShift);
        const outLabel = i === clipPaths.length - 1 ? '[vfinal]' : `[v${i}]`;
        parts.push(`${prevLabel}[${i}:v]xfade=transition=${trans}:duration=${xfadeDur.toFixed(2)}:offset=${offset.toFixed(2)}${outLabel}`);
        prevLabel = outLabel;
        offset += Math.max(0.5, sceneDurations[i] - xfadeDur);
      }

      await execFileAsync(
        'ffmpeg',
        [
          '-y',
          '-v',
          'error',
          '-threads',
          '0',
          ...inputs,
          '-filter_complex',
          parts.join(';'),
          '-map',
          '[vfinal]',
          '-c:v',
          'libx264',
          '-preset',
          'veryfast',
          '-crf',
          '20',
          '-pix_fmt',
          'yuv420p',
          '-r',
          String(fps),
          videoOnlyPath,
        ],
        FFMPEG_EXEC_OPTS
      );
    }
    await db.run(`UPDATE render_jobs SET progress = ? WHERE job_id = ?`, computeRenderJobProgress('mux'), jobId);

    const visualDuration = (await probeAudioDurationSec(videoOnlyPath)) || Math.max(totalVoiceDur, runningStart);

    // 5. Mix full unbroken soundtrack: voice + sidechain-ducked epic drone + hook/reveal SFX
    const finalAudioWav = path.join(workDir, 'soundtrack_master.wav');
    await mixFullVideoSoundtrack({
      totalDurationSec: visualDuration,
      voiceWavPath: continuousVoiceWav,
      themeId: params.blueprint.themeId,
      sceneStartsSec: sceneStarts,
      musicEnabled,
      musicVolume,
      sfxEnabled,
      workDir,
      outWavPath: finalAudioWav,
    });

    // 6. Mux final broadcast-quality 1080x1920 MP4
    const fileName = `${jobId}.mp4`;
    const outAbsPath = path.join(config.generatedDir, fileName);
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-v',
        'error',
        '-threads',
        '2',
        '-i',
        videoOnlyPath,
        '-i',
        finalAudioWav,
        '-map',
        '0:v:0',
        '-map',
        '1:a:0',
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-ar',
        '48000',
        '-ac',
        '2',
        '-shortest',
        '-movflags',
        '+faststart',
        outAbsPath,
      ],
      FFMPEG_EXEC_OPTS
    );

    const stat = fs.statSync(outAbsPath);
    const totalDuration = await probeAudioDurationSec(outAbsPath);

    await db.run(
      `UPDATE render_jobs
       SET status = 'COMPLETED',
           progress = 100,
           output_path = ?,
           validation_report = ?::jsonb,
           completed_at = NOW()
       WHERE job_id = ?`,
      outAbsPath,
      JSON.stringify({
        durationSec: totalDuration,
        sizeBytes: stat.size,
        sceneCount: clipPaths.length,
        voiceProviderUsed,
        voiceName,
        fallbackUsed,
        warnings,
        musicEnabled,
        sfxEnabled,
        resolution: '1080x1920',
        codec: 'h264',
        audioCodec: 'aac 192k 48kHz',
      }),
      jobId
    );

    await db.run(
      `UPDATE mb_scripts
       SET video_path = ?, render_job_id = ?, status = 'rendered', updated_at = NOW()
       WHERE id = ?`,
      outAbsPath,
      jobId,
      params.scriptId
    );

    const fileHash = crypto.createHash('sha256').update(`${jobId}:${stat.size}:${stat.mtimeMs}`).digest('hex');
    await db
      .run(
        `INSERT INTO media_assets (asset_type, title, file_path, file_hash, metadata)
         VALUES ('video_mp4', ?, ?, ?, ?::jsonb)`,
        params.blueprint.title,
        outAbsPath,
        fileHash,
        JSON.stringify({
          jobId,
          scriptId: params.scriptId,
          source: 'mb_rahasya_studio',
          width: 1080,
          height: 1920,
          sizeBytes: stat.size,
          validation: {
            width: 1080,
            height: 1920,
            durationSec: totalDuration,
            fileSizeBytes: stat.size,
          },
        })
      )
      .catch(() => undefined);

    return {
      renderJobId: jobId,
      outputPath: outAbsPath,
      fileName,
      durationSec: totalDuration,
      sizeBytes: stat.size,
      voiceProviderUsed,
      voiceName,
      fallbackUsed,
      warnings,
      musicEnabled,
      sfxEnabled,
      sceneCount: clipPaths.length,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await db.run(
      `UPDATE render_jobs SET status = 'FAILED', error_message = ?, completed_at = NOW() WHERE job_id = ?`,
      msg.slice(0, 800),
      jobId
    );
    throw err;
  } finally {
    try {
      fs.rmSync(workDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup error
    }
  }
}
