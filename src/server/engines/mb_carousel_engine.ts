import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { config } from '../config';
import type { AppDb } from '../db/app_db';
import {
  MB_BRAND_DEFAULTS,
  MB_CROP_PRESETS,
  MB_EPIC_LABELS,
  MB_MOOD_THEMES,
  MB_PILLAR_LABELS,
  applyVisualMatchingToScenes,
  type MBCropPreset,
  type MBEpic,
  type MBHookMood,
  type MBMoodThemeId,
  type MBPillar,
  type MBSceneBeat,
  type MBScriptBlueprint,
} from '../../shared/mbRahasyaTypes';
import { listMbVisualAssets, resolveMbAssetDiskPath } from '../services/mb_visual_service';

export type MbCarouselFormat = '4:5' | '1:1' | '16:9';

export interface MbCarouselDeckResult {
  deckKey: string;
  format: MbCarouselFormat;
  slideCount: number;
  title: string;
  epic: MBEpic;
  pillar: MBPillar;
  themeId: MBMoodThemeId;
  caption: string;
  hashtags: string;
  slides: Array<{
    slideNumber: number;
    filePath: string;
    label: string;
    caption: string;
  }>;
}

function getCarouselDimensions(format: MbCarouselFormat): { width: number; height: number } {
  if (format === '1:1') return { width: 1080, height: 1080 };
  if (format === '16:9') return { width: 1280, height: 720 };
  return { width: 1080, height: 1350 };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text: string, maxChars: number, maxLines = 4): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if ((cur + ' ' + w).length <= maxChars) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

async function renderMbCarouselSlidePng(params: {
  scene: MBSceneBeat;
  assetPath: string;
  title: string;
  epic: MBEpic;
  pillar: MBPillar;
  themeId: MBMoodThemeId;
  sourceRef: string;
  slideIndex: number;
  totalSlides: number;
  width: number;
  height: number;
  brandWordmark: string;
  brandHandle: string;
}): Promise<Buffer> {
  const { width, height } = params;
  const theme = MB_MOOD_THEMES[params.scene.moodTheme] || MB_MOOD_THEMES[params.themeId] || MB_MOOD_THEMES.kurukshetra_ember;
  const cropSpec = MB_CROP_PRESETS[(params.scene.cropPreset || 'full') as MBCropPreset] || MB_CROP_PRESETS.full;

  const scale = Math.max(1.0, Math.min(1.24, cropSpec.zoom));
  const scaledW = Math.round(width * scale);
  const scaledH = Math.round(height * scale);
  const maxLeft = Math.max(0, scaledW - width);
  const maxTop = Math.max(0, scaledH - height);
  const left = Math.max(0, Math.min(maxLeft, Math.round(maxLeft * cropSpec.gravityX)));
  const top = Math.max(0, Math.min(maxTop, Math.round(maxTop * cropSpec.gravityY)));

  const baseBuf = await sharp(params.assetPath)
    .resize(scaledW, scaledH, { fit: 'cover', position: 'center', kernel: 'lanczos3' })
    .extract({ left, top, width, height })
    .linear(1.09, -10)
    .modulate({ saturation: 1.12, brightness: 0.95 })
    .sharpen({ sigma: 0.95, m1: 0.7, m2: 1.8 })
    .toBuffer();

  const isCover = params.slideIndex === 0;
  const isLast = params.slideIndex === params.totalSlides - 1;
  const headline = isCover
    ? params.scene.onScreenCaption || params.title
    : params.scene.onScreenCaption || params.scene.narrationLine;
  const bodyText = isCover
    ? 'Swipe karein asli rahasya jaanne ke liye  →'
    : params.scene.narrationLine;

  const highlightSet = new Set(
    (params.scene.captionHighlightWords || []).map((w) => w.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()).filter(Boolean)
  );

  const headLines = wrapLines(headline, width >= 1200 ? 34 : 24, 3);
  const bodyLines = isCover ? [bodyText] : wrapLines(bodyText, width >= 1200 ? 52 : 36, 4);

  const headFont = Math.round(height * (isCover ? 0.052 : 0.044));
  const headLineH = Math.round(headFont * 1.24);
  const bodyFont = Math.round(height * 0.025);
  const bodyLineH = Math.round(bodyFont * 1.38);

  const totalTextH = headLines.length * headLineH + 24 + bodyLines.length * bodyLineH;
  const blockStartY = Math.round(height * (height > width ? 0.67 : 0.56)) - Math.round(totalTextH * 0.34);

  const padX = Math.round(width * 0.06);
  const topY = Math.round(height * 0.05);
  const pillH = Math.max(40, Math.round(height * 0.04));

  const headSvg = headLines
    .map((line, idx) => {
      const y = blockStartY + idx * headLineH;
      const words = line.trim().split(/\s+/).filter(Boolean);
      const tspans = words
        .map((w, wi) => {
          const clean = w.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
          const hi = clean && highlightSet.has(clean);
          const sep = wi < words.length - 1 ? '<tspan fill="#FFFBF2">&#160;</tspan>' : '';
          return `<tspan fill="${hi ? theme.highlightColor : '#FFFBF2'}" font-weight="${hi ? '800' : '700'}">${escapeXml(w)}</tspan>${sep}`;
        })
        .join('');
      return `<text x="${Math.round(width / 2)}" y="${y}" text-anchor="middle" xml:space="preserve"
        font-family="Noto Sans Display, Noto Sans, Liberation Sans, sans-serif" font-size="${headFont}"
        letter-spacing="0.4" filter="url(#textShadow)">${tspans}</text>`;
    })
    .join('\n');

  const bodyStartY = blockStartY + headLines.length * headLineH + Math.round(bodyFont * 1.35);
  const bodySvg = bodyLines
    .map((line, idx) => {
      const y = bodyStartY + idx * bodyLineH;
      return `<text x="${Math.round(width / 2)}" y="${y}" text-anchor="middle"
        font-family="Noto Sans Display, Noto Sans, sans-serif" font-size="${bodyFont}" font-weight="500"
        fill="#F5ECE0" fill-opacity="0.94" filter="url(#softShadow)">${escapeXml(line)}</text>`;
    })
    .join('\n');

  const slideLabel = isCover
    ? 'UNTOLD STORY'
    : isLast
      ? 'FOLLOW FOR MORE'
      : `PART ${params.slideIndex} / ${params.totalSlides - 1}`;
  const footerY = Math.round(height * 0.94);

  const svg = Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="topFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#050403" stop-opacity="0.82"/>
          <stop offset="24%" stop-color="#050403" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="botFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="36%" stop-color="#050403" stop-opacity="0"/>
          <stop offset="64%" stop-color="#070504" stop-opacity="0.62"/>
          <stop offset="86%" stop-color="#050403" stop-opacity="0.90"/>
          <stop offset="100%" stop-color="#030202" stop-opacity="0.97"/>
        </linearGradient>
        <radialGradient id="cineVig" cx="50%" cy="42%" r="72%">
          <stop offset="48%" stop-color="rgba(0,0,0,0)" />
          <stop offset="100%" stop-color="${theme.vignetteColor}" stop-opacity="0.78" />
        </radialGradient>
        <linearGradient id="goldLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${theme.accentColor}" stop-opacity="0" />
          <stop offset="50%" stop-color="${theme.highlightColor}" stop-opacity="0.92" />
          <stop offset="100%" stop-color="${theme.accentColor}" stop-opacity="0" />
        </linearGradient>
        <filter id="textShadow" x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="7" flood-color="#000000" flood-opacity="0.92" />
          <feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="#000000" flood-opacity="0.95" />
        </filter>
        <filter id="softShadow" x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#000000" flood-opacity="0.88" />
        </filter>
      </defs>

      <rect width="${width}" height="${height}" fill="url(#cineVig)" />
      <rect width="${width}" height="${height}" fill="url(#topFade)" />
      <rect width="${width}" height="${height}" fill="url(#botFade)" />

      <!-- Delicate Inner Cinema Hairline Frame -->
      <rect x="22" y="22" width="${width - 44}" height="${height - 44}" rx="14" fill="none"
            stroke="${theme.accentColor}" stroke-opacity="0.28" stroke-width="1.5" />

      <!-- Tight Editorial Serif Brand Wordmark Badge -->
      <rect x="${padX}" y="${topY}" rx="8" ry="8"
            width="${Math.max(200, Math.min(390, Math.round(params.brandWordmark.length * pillH * 0.44 * 0.72 + 54)))}" height="${pillH}"
            fill="rgba(8,6,5,0.62)" stroke="${theme.accentColor}" stroke-opacity="0.55" stroke-width="1.5" />
      <rect x="${padX + 14}" y="${topY + Math.round(pillH * 0.28)}" width="4" height="${Math.round(pillH * 0.44)}" rx="2" fill="${theme.highlightColor}" />
      <text x="${padX + 30}" y="${topY + Math.round(pillH * 0.66)}"
            font-family="Noto Serif Display, Noto Serif, Georgia, serif"
            font-size="${Math.round(pillH * 0.44)}" font-weight="700" fill="#FFF8EA" letter-spacing="2.2">${escapeXml(params.brandWordmark)}</text>

      <!-- Minimal Slide Counter -->
      <text x="${width - padX}" y="${topY + Math.round(pillH * 0.65)}"
            text-anchor="end" font-family="Noto Sans Display, Noto Sans, sans-serif"
            font-size="${Math.round(pillH * 0.36)}" font-weight="700" fill="${theme.highlightColor}" letter-spacing="2.2"
            filter="url(#softShadow)">${escapeXml(slideLabel)}</text>

      <!-- Epic / Pillar -->
      <text x="${padX}" y="${topY + pillH + 26}"
            font-family="Noto Sans Display, Noto Sans, sans-serif" font-size="${Math.round(pillH * 0.34)}"
            font-weight="600" fill="#F3E6CC" fill-opacity="0.88" letter-spacing="2.6"
            filter="url(#softShadow)">${escapeXml(MB_EPIC_LABELS[params.epic].toUpperCase())}  •  ${escapeXml(MB_PILLAR_LABELS[params.pillar].toUpperCase())}</text>

      <rect x="${Math.round(width * 0.24)}" y="${blockStartY - headFont - 18}" width="${Math.round(width * 0.52)}" height="2.5" rx="2" fill="url(#goldLine)" />

      ${headSvg}
      ${bodySvg}

      <!-- Source & Handle Footer -->
      <rect x="${padX}" y="${footerY - 34}" width="${width - padX * 2}" height="1.5" fill="url(#goldLine)" />
      <text x="${padX}" y="${footerY}" font-family="Noto Sans Display, Noto Sans, sans-serif"
            font-size="19" font-weight="500" fill="#E5D7BF" filter="url(#softShadow)">${escapeXml(params.sourceRef || 'MB Rahasya Archive')}</text>
      <text x="${width - padX}" y="${footerY}" text-anchor="end" font-family="Noto Sans Display, Noto Sans, sans-serif"
            font-size="21" font-weight="700" fill="${theme.highlightColor}" letter-spacing="1.2" filter="url(#softShadow)">${escapeXml(params.brandHandle)}</text>
    </svg>
  `);

  return sharp(baseBuf)
    .composite([{ input: svg, top: 0, left: 0 }])
    .png()
    .toBuffer();
}

/**
 * Picks a real MB Rahasya story blueprint from `mb_stories` (matching epic/mood if given).
 */
export async function pickMbStoryForGeneration(
  db: AppDb,
  options?: { epic?: MBEpic; storyId?: number; hookMood?: MBHookMood }
): Promise<{ storyId: number; blueprint: MBScriptBlueprint; summary: string }> {
  let row: Record<string, unknown> | undefined;
  if (options?.storyId) {
    row = await db.get<Record<string, unknown>>(`SELECT * FROM mb_stories WHERE id = ? LIMIT 1`, options.storyId);
  }
  if (!row && options?.epic) {
    row = await db.get<Record<string, unknown>>(
      `SELECT * FROM mb_stories WHERE epic = ? ORDER BY COALESCE(updated_at, created_at) ASC, RANDOM() LIMIT 1`,
      options.epic
    );
  }
  if (!row) {
    row = await db.get<Record<string, unknown>>(`SELECT * FROM mb_stories ORDER BY RANDOM() LIMIT 1`);
  }
  if (!row) {
    throw new Error('No MB Rahasya stories found in mb_stories. Restart the server to re-seed the Story Vault.');
  }

  const parsed =
    typeof row.script_json === 'string'
      ? (JSON.parse(row.script_json) as MBScriptBlueprint)
      : (row.script_json as MBScriptBlueprint);

  let hookIdx = parsed.selectedHookIndex || 0;
  if (options?.hookMood && Array.isArray(parsed.hooks)) {
    const found = parsed.hooks.findIndex((h) => h.mood === options.hookMood);
    if (found >= 0) hookIdx = found;
  }

  const chosenHook = parsed.hooks?.[hookIdx];
  const blueprint: MBScriptBlueprint = {
    ...parsed,
    selectedHookIndex: hookIdx,
    hookMood: chosenHook?.mood || parsed.hookMood,
    scenes: (parsed.scenes || []).map((s, idx) =>
      idx === 0 && chosenHook
        ? {
            ...s,
            narrationLine: chosenHook.spokenLine,
            onScreenCaption: chosenHook.onScreenText,
            captionHighlightWords: chosenHook.highlightWords,
          }
        : s
    ),
  };

  return {
    storyId: Number(row.id),
    blueprint,
    summary: String(row.summary || ''),
  };
}

/**
 * Generates a real MB Rahasya single image or multi-slide carousel deck (PNGs on disk + `image_carousels` DB row).
 * 100% Ramayana, Mahabharata & Epic Connections — zero astrology / Rashifal!
 */
export async function generateMbCarouselDeck(
  db: AppDb,
  params: {
    storyId?: number;
    epic?: MBEpic;
    hookMood?: MBHookMood;
    themeId?: MBMoodThemeId;
    format?: MbCarouselFormat;
    singleImage?: boolean;
    brandGroupId?: number | null;
    date?: string;
  }
): Promise<MbCarouselDeckResult> {
  const format: MbCarouselFormat = params.format || '4:5';
  const { width, height } = getCarouselDimensions(format);
  const { storyId, blueprint, summary } = await pickMbStoryForGeneration(db, {
    storyId: params.storyId,
    epic: params.epic,
    hookMood: params.hookMood,
  });

  const themeId = params.themeId || blueprint.themeId;
  const allAssets = await listMbVisualAssets(db);
  const matchedScenes = applyVisualMatchingToScenes(
    blueprint.scenes.map((s) => ({ ...s, moodTheme: themeId })),
    blueprint.epic,
    allAssets
  );

  const selectedScenes = params.singleImage ? matchedScenes.slice(0, 1) : matchedScenes;
  const deckKey = `mb_${params.singleImage ? 'img' : 'car'}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const deckDir = path.join(config.carouselsDir, deckKey);
  fs.mkdirSync(deckDir, { recursive: true });

  const brand = await db.get<{ brand_wordmark: string | null; handle_label: string | null }>(
    `SELECT brand_wordmark, handle_label FROM brand_groups ORDER BY id ASC LIMIT 1`
  );
  const wordmark = brand?.brand_wordmark || MB_BRAND_DEFAULTS.wordmark;
  const handle = brand?.handle_label || MB_BRAND_DEFAULTS.handle;

  const slides: MbCarouselDeckResult['slides'] = [];

  for (let i = 0; i < selectedScenes.length; i++) {
    const scene = selectedScenes[i];
    const resolved =
      (scene.imageAssetId ? await resolveMbAssetDiskPath(db, scene.imageAssetId) : null) ||
      (scene.imageAssetKey ? await resolveMbAssetDiskPath(db, scene.imageAssetKey) : null) ||
      (allAssets[0] ? await resolveMbAssetDiskPath(db, allAssets[0].id) : null);

    if (!resolved) {
      throw new Error('No MB Rahasya artwork available to render carousel.');
    }

    const pngBuf = await renderMbCarouselSlidePng({
      scene,
      assetPath: resolved.filePath,
      title: blueprint.title,
      epic: blueprint.epic,
      pillar: blueprint.pillar,
      themeId,
      sourceRef: blueprint.sourceRef,
      slideIndex: i,
      totalSlides: selectedScenes.length,
      width,
      height,
      brandWordmark: wordmark,
      brandHandle: handle,
    });

    const slideNum = i + 1;
    const outPath = path.join(deckDir, `slide_${String(slideNum).padStart(2, '0')}.png`);
    fs.writeFileSync(outPath, pngBuf);
    slides.push({
      slideNumber: slideNum,
      filePath: outPath,
      label: scene.label,
      caption: scene.onScreenCaption || scene.narrationLine,
    });
  }

  const caption = `${blueprint.title}\n\n${summary}\n\nSource: ${blueprint.sourceRef}\n\n${blueprint.ctaLoopLine}`;
  const hashtags = (blueprint.hashtags || [...MB_BRAND_DEFAULTS.hashtags]).join(' ');
  const dateStr = params.date || new Date().toISOString().slice(0, 10);
  const mediaType = params.singleImage ? 'image' : 'carousel';
  const filePaths = slides.map((s) => s.filePath);
  const contentHash = crypto
    .createHash('sha256')
    .update(`${deckKey}:${blueprint.title}:${blueprint.epic}:${slides.length}`)
    .digest('hex')
    .slice(0, 32);

  await db.run(
    `INSERT INTO image_carousels (
       deck_key, date, location_id, media_type, content_type, sign_or_number,
       language, format, template_theme, title, caption, hashtags,
       slide_count, slides_json, file_paths_json, content_hash, approval_status,
       brand_group_id, generation_source, generation_reason
     ) VALUES (?, ?, 'ludhiana-in', ?, ?, ?, 'en', ?, ?, ?, ?, ?, ?, ?::jsonb, ?::jsonb, ?, 'approved', ?, 'mb_rahasya_studio', ?)`,
    deckKey,
    dateStr,
    mediaType,
    'knowledge',
    blueprint.epic,
    format,
    themeId,
    blueprint.title,
    caption,
    hashtags,
    slides.length,
    JSON.stringify(
      slides.map((s) => ({
        slideNumber: s.slideNumber,
        filePath: s.filePath,
        title: s.label,
        caption: s.caption,
      }))
    ),
    JSON.stringify(filePaths),
    contentHash,
    params.brandGroupId ?? null,
    `MB Rahasya story #${storyId}: ${blueprint.title}`
  );

  return {
    deckKey,
    format,
    slideCount: slides.length,
    title: blueprint.title,
    epic: blueprint.epic,
    pillar: blueprint.pillar,
    themeId,
    caption,
    hashtags,
    slides,
  };
}
