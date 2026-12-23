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
  normalizeCharacterId,
  type MBCropPreset,
  type MBEpic,
  type MBMoodThemeId,
  type MBPillar,
  type MBSceneBeat,
  type MBShotType,
  type MBVisualAssetRecord,
} from '../../shared/mbRahasyaTypes';

interface BuiltinAssetSpec {
  assetKey: string;
  filePrefix: string;
  title: string;
  epic: MBEpic;
  characters: string[];
  moodTags: MBMoodThemeId[];
  shotType: MBShotType;
}

const BUILTIN_ASSET_SPECS: BuiltinAssetSpec[] = [
  {
    assetKey: 'mb_builtin_krishna_arjun',
    filePrefix: 'mb_krishna_arjun_',
    title: 'Krishna & Arjun — Kurukshetra Chariot',
    epic: 'mahabharata',
    characters: ['krishna', 'arjun', 'bhishma', 'duryodhana', 'abhimanyu'],
    moodTags: ['kurukshetra_ember', 'dwarka_sapphire'],
    shotType: 'duo_confrontation',
  },
  {
    assetKey: 'mb_builtin_krishna_portrait',
    filePrefix: 'mb_krishna_portrait_',
    title: 'Lord Krishna — Cosmic Portrait',
    epic: 'mahabharata',
    characters: ['krishna', 'barbarika', 'draupadi'],
    moodTags: ['dwarka_sapphire', 'kailash_silver'],
    shotType: 'hero_portrait',
  },
  {
    assetKey: 'mb_builtin_arjun_warrior',
    filePrefix: 'mb_arjun_warrior_',
    title: 'Arjun — Gandiva Warrior at Dusk',
    epic: 'mahabharata',
    characters: ['arjun', 'abhimanyu', 'ashwatthama', 'barbarika', 'indra'],
    moodTags: ['kurukshetra_ember', 'kailash_silver', 'lanka_obsidian'],
    shotType: 'action_midshot',
  },
  {
    assetKey: 'mb_builtin_karna_surya',
    filePrefix: 'mb_karna_surya_',
    title: 'Karna — Suryaputra in Golden Kavach',
    epic: 'mahabharata',
    characters: ['karna', 'surya', 'indra', 'duryodhana', 'bhishma'],
    moodTags: ['kurukshetra_ember', 'lanka_obsidian'],
    shotType: 'hero_portrait',
  },
  {
    assetKey: 'mb_builtin_hanuman_epic',
    filePrefix: 'mb_hanuman_epic_',
    title: 'Lord Hanuman — Over Lanka Cliffs',
    epic: 'connection',
    characters: ['hanuman', 'ravana', 'vibhishan'],
    moodTags: ['lanka_obsidian', 'kurukshetra_ember', 'ayodhya_dawn', 'kailash_silver'],
    shotType: 'divine_reveal',
  },
  {
    assetKey: 'mb_builtin_ram_ayodhya',
    filePrefix: 'mb_ram_ayodhya_',
    title: 'Lord Ram — Dandaka Forest Dawn',
    epic: 'ramayana',
    characters: ['ram', 'lakshman', 'sita', 'urmila', 'vibhishan', 'ravana'],
    moodTags: ['ayodhya_dawn', 'dandaka_mist', 'kailash_silver'],
    shotType: 'establishing_wide',
  },
];

function getImagesDir(): string {
  return path.resolve(process.cwd(), 'src/assets/images');
}

function findBuiltinFileByPrefix(prefix: string): string | null {
  const dir = getImagesDir();
  if (!fs.existsSync(dir)) return null;
  const match = fs.readdirSync(dir).find((name) => name.startsWith(prefix) && /\.(jpe?g|png|webp)$/i.test(name));
  return match ? path.join(dir, match) : null;
}

export async function seedMbBuiltinVisualAssets(db: AppDb): Promise<{ registered: number }> {
  let registered = 0;
  for (const spec of BUILTIN_ASSET_SPECS) {
    const absPath = findBuiltinFileByPrefix(spec.filePrefix);
    if (!absPath) continue;
    const relPath = path.relative(process.cwd(), absPath).replace(/\\/g, '/');

    let width = 1080;
    let height = 1920;
    try {
      const meta = await sharp(absPath).metadata();
      width = meta.width || 1080;
      height = meta.height || 1920;
    } catch {
      // ignore metadata read fallback
    }

    const existing = await db.get<{ id: number }>(
      `SELECT id FROM mb_visual_assets WHERE asset_key = ? LIMIT 1`,
      spec.assetKey
    );
    if (existing) continue;

    await db.run(
      `INSERT INTO mb_visual_assets (
         asset_key, title, epic, characters_json, mood_tags_json, shot_type,
         file_path, mime_type, source, width, height
       ) VALUES (?, ?, ?, ?::jsonb, ?::jsonb, ?, ?, 'image/jpeg', 'builtin', ?, ?)
       ON CONFLICT (asset_key) DO NOTHING`,
      spec.assetKey,
      spec.title,
      spec.epic,
      JSON.stringify(spec.characters),
      JSON.stringify(spec.moodTags),
      spec.shotType,
      relPath,
      width,
      height
    );
    registered += 1;
  }
  return { registered };
}

function parseJsonStringArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map((x) => String(x));
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed.map((x) => String(x)) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function rowToAssetRecord(row: Record<string, unknown>): MBVisualAssetRecord {
  const id = Number(row.id);
  return {
    id,
    assetKey: String(row.asset_key || ''),
    title: String(row.title || ''),
    epic: (['mahabharata', 'ramayana', 'connection'].includes(String(row.epic))
      ? String(row.epic)
      : 'mahabharata') as MBEpic,
    characters: parseJsonStringArray(row.characters_json),
    moodTags: parseJsonStringArray(row.mood_tags_json),
    shotType: (row.shot_type || 'hero_portrait') as MBShotType,
    source: row.source === 'uploaded' ? 'uploaded' : 'builtin',
    mimeType: String(row.mime_type || 'image/jpeg'),
    width: Number(row.width || 1080),
    height: Number(row.height || 1920),
    imageUrl: `/api/v1/mb/assets/${id}/image`,
    createdAt: String(row.created_at || ''),
  };
}

export async function listMbVisualAssets(db: AppDb, characterFilter?: string): Promise<MBVisualAssetRecord[]> {
  const rows = await db.all<Record<string, unknown>>(
    `SELECT * FROM mb_visual_assets ORDER BY source DESC, id ASC`
  );
  const all = rows.map(rowToAssetRecord);
  if (!characterFilter || characterFilter === 'all') return all;
  const norm = normalizeCharacterId(characterFilter) || characterFilter.trim().toLowerCase();
  return all.filter((a) => a.characters.map((c) => c.toLowerCase()).includes(norm));
}

export async function resolveMbAssetDiskPath(
  db: AppDb,
  assetIdOrKey: number | string
): Promise<{ filePath: string; mimeType: string; record: MBVisualAssetRecord } | null> {
  const row =
    typeof assetIdOrKey === 'number'
      ? await db.get<Record<string, unknown>>(`SELECT * FROM mb_visual_assets WHERE id = ? LIMIT 1`, assetIdOrKey)
      : await db.get<Record<string, unknown>>(`SELECT * FROM mb_visual_assets WHERE asset_key = ? LIMIT 1`, assetIdOrKey);

  if (!row) return null;
  const stored = String(row.file_path || '');
  if (!stored) return null;

  const isUploaded = row.source === 'uploaded';
  const baseDir = isUploaded ? path.resolve(config.mbAssetsDir) : path.resolve(process.cwd(), 'src/assets/images');
  const candidate = path.isAbsolute(stored) ? path.resolve(stored) : path.resolve(process.cwd(), stored);

  if (!candidate.startsWith(baseDir + path.sep) && candidate !== baseDir) {
    return null;
  }
  if (!fs.existsSync(candidate)) return null;

  return {
    filePath: candidate,
    mimeType: String(row.mime_type || 'image/jpeg'),
    record: rowToAssetRecord(row),
  };
}

export async function saveUploadedMbVisualAsset(
  db: AppDb,
  params: {
    title: string;
    epic: MBEpic;
    characters: string[];
    moodTags: MBMoodThemeId[];
    shotType: MBShotType;
    dataUrl: string;
  }
): Promise<MBVisualAssetRecord> {
  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/i.exec(params.dataUrl.trim());
  if (!match) {
    throw new Error('Only JPEG, PNG, or WebP images are supported.');
  }
  const rawMime = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const ext = rawMime === 'image/png' ? 'png' : rawMime === 'image/webp' ? 'webp' : 'jpg';
  const buf = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');

  if (buf.length < 1024) {
    throw new Error('Image file is too small or corrupted.');
  }
  if (buf.length > 8 * 1024 * 1024) {
    throw new Error('Image size must be 8 MB or smaller.');
  }

  fs.mkdirSync(config.mbAssetsDir, { recursive: true });
  const assetKey = `mb_upload_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const outAbs = path.join(config.mbAssetsDir, `${assetKey}.${ext}`);

  // Re-encode safely via sharp to strip metadata & ensure valid raster image
  const img = sharp(buf).rotate();
  const meta = await img.metadata();
  const width = Math.min(2160, meta.width || 1080);
  const height = Math.min(3840, meta.height || 1920);
  if (ext === 'png') {
    await img.resize({ width: 1620, withoutEnlargement: true }).png({ quality: 90 }).toFile(outAbs);
  } else if (ext === 'webp') {
    await img.resize({ width: 1620, withoutEnlargement: true }).webp({ quality: 90 }).toFile(outAbs);
  } else {
    await img.resize({ width: 1620, withoutEnlargement: true }).jpeg({ quality: 90, mozjpeg: true }).toFile(outAbs);
  }

  const normalizedChars = Array.from(
    new Set(
      params.characters
        .map((c) => normalizeCharacterId(c) || c.trim().toLowerCase())
        .filter(Boolean)
    )
  );
  const relPath = path.relative(process.cwd(), outAbs).replace(/\\/g, '/');

  const inserted = await db.get<{ id: number }>(
    `INSERT INTO mb_visual_assets (
       asset_key, title, epic, characters_json, mood_tags_json, shot_type,
       file_path, mime_type, source, width, height
     ) VALUES (?, ?, ?, ?::jsonb, ?::jsonb, ?, ?, ?, 'uploaded', ?, ?)
     RETURNING id`,
    assetKey,
    params.title.trim(),
    params.epic,
    JSON.stringify(normalizedChars),
    JSON.stringify(params.moodTags.length > 0 ? params.moodTags : ['kurukshetra_ember']),
    params.shotType,
    relPath,
    rawMime,
    width,
    height
  );

  const row = await db.get<Record<string, unknown>>(
    `SELECT * FROM mb_visual_assets WHERE id = ? LIMIT 1`,
    inserted!.id
  );
  return rowToAssetRecord(row!);
}

export async function deleteUploadedMbVisualAsset(db: AppDb, id: number): Promise<boolean> {
  const row = await db.get<{ source: string; file_path: string }>(
    `SELECT source, file_path FROM mb_visual_assets WHERE id = ? LIMIT 1`,
    id
  );
  if (!row) return false;
  if (row.source !== 'uploaded') {
    throw new Error('Built-in paintings cannot be deleted.');
  }
  const baseDir = path.resolve(config.mbAssetsDir);
  const candidate = path.isAbsolute(row.file_path)
    ? path.resolve(row.file_path)
    : path.resolve(process.cwd(), row.file_path);
  if (candidate.startsWith(baseDir + path.sep) && fs.existsSync(candidate)) {
    fs.unlinkSync(candidate);
  }
  await db.run(`DELETE FROM mb_visual_assets WHERE id = ?`, id);
  return true;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapCaptionLines(text: string, maxCharsPerLine = 19): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + ' ' + w).length <= maxCharsPerLine) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

/**
 * Builds SVG <tspan> runs with explicit &#160; word separators so librsvg NEVER collapses
 * spaces between words (fixing "KrishnaneArjunko" / "AajPEHLEtumutro").
 */
function buildSpacedCaptionTspans(
  line: string,
  highlightSet: Set<string>,
  highlightColor: string,
  baseColor = '#FFFBF2'
): string {
  const words = line.trim().split(/\s+/).filter(Boolean);
  return words
    .map((word, idx) => {
      const clean = word.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      const isHighlight = Boolean(clean && highlightSet.has(clean));
      const fill = isHighlight ? highlightColor : baseColor;
      const weight = isHighlight ? '800' : '700';
      const sep = idx < words.length - 1 ? `<tspan fill="${baseColor}">&#160;</tspan>` : '';
      return `<tspan fill="${fill}" font-weight="${weight}">${escapeXml(word)}</tspan>${sep}`;
    })
    .join('');
}

function estimateWordmarkBoxWidth(wordmark: string, fontSize: number): number {
  // Generous serif cap width estimate + left bar + horizontal padding
  const raw = Math.round(wordmark.length * fontSize * 0.72 + 54);
  return Math.max(190, Math.min(420, raw));
}

/**
 * Renders the crisp, filmic color-graded HERO painting plane (Layer 1 for 2.5D Ken Burns).
 */
export async function renderMbArtBackdropPng(params: {
  assetPath: string;
  cropPreset?: MBCropPreset;
  moodTheme?: MBMoodThemeId;
  width?: number;
  height?: number;
  oversample?: number; // e.g., 1.20 for ultra-smooth eased 2.5D zoompan
}): Promise<Buffer> {
  const width = params.width || 1080;
  const height = params.height || 1920;
  const targetW = Math.round(width * (params.oversample || 1));
  const targetH = Math.round(height * (params.oversample || 1));

  const theme = MB_MOOD_THEMES[params.moodTheme || 'kurukshetra_ember'] || MB_MOOD_THEMES.kurukshetra_ember;
  const cropSpec = MB_CROP_PRESETS[(params.cropPreset || 'full') as MBCropPreset] || MB_CROP_PRESETS.full;

  // Keep crop zoom restrained so paintings stay razor-sharp without pixelation
  const scale = Math.max(1.0, Math.min(1.24, cropSpec.zoom));
  const scaledW = Math.round(targetW * scale);
  const scaledH = Math.round(targetH * scale);

  const maxLeft = Math.max(0, scaledW - targetW);
  const maxTop = Math.max(0, scaledH - targetH);
  const extractLeft = Math.max(0, Math.min(maxLeft, Math.round(maxLeft * cropSpec.gravityX)));
  const extractTop = Math.max(0, Math.min(maxTop, Math.round(maxTop * cropSpec.gravityY)));

  const artBuf = await sharp(params.assetPath)
    .resize(scaledW, scaledH, {
      fit: 'cover',
      position: 'center',
      kernel: 'lanczos3',
    })
    .extract({ left: extractLeft, top: extractTop, width: targetW, height: targetH })
    .linear(1.09, -9)
    .modulate({ saturation: 1.14, brightness: 0.98 })
    .sharpen({ sigma: 0.95, m1: 0.7, m2: 1.8 })
    .toBuffer();

  const gradeSvg = Buffer.from(`
    <svg width="${targetW}" height="${targetH}" viewBox="0 0 ${targetW} ${targetH}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="cineVig" cx="50%" cy="40%" r="74%">
          <stop offset="50%" stop-color="rgba(0,0,0,0)" />
          <stop offset="84%" stop-color="rgba(${theme.tintRgb.r},${theme.tintRgb.g},${theme.tintRgb.b},0.22)" />
          <stop offset="100%" stop-color="${theme.vignetteColor}" stop-opacity="0.72" />
        </radialGradient>
        <linearGradient id="moodGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(${theme.tintRgb.r},${theme.tintRgb.g},${theme.tintRgb.b},0.14)" />
          <stop offset="46%" stop-color="rgba(0,0,0,0)" />
          <stop offset="100%" stop-color="rgba(${Math.round(theme.tintRgb.r * 0.35)},${Math.round(theme.tintRgb.g * 0.25)},${Math.round(theme.tintRgb.b * 0.25)},0.28)" />
        </linearGradient>
      </defs>
      <rect width="${targetW}" height="${targetH}" fill="url(#moodGlow)" />
      <rect width="${targetW}" height="${targetH}" fill="url(#cineVig)" />
    </svg>
  `);

  return sharp(artBuf)
    .composite([{ input: gradeSvg, top: 0, left: 0 }])
    .png({ compressionLevel: 5 })
    .toBuffer();
}

/**
 * Generates the soft atmospheric DEPTH background plane (Layer 0 for 2.5D Ken Burns parallax).
 * Blurred + subtly darkened so the sharp foreground painting glides cleanly in depth above it.
 */
export async function renderMbParallaxBgPng(params: {
  assetPath: string;
  moodTheme?: MBMoodThemeId;
  width?: number;
  height?: number;
  oversample?: number;
}): Promise<Buffer> {
  const targetW = Math.round((params.width || 1080) * (params.oversample || 1.15));
  const targetH = Math.round((params.height || 1920) * (params.oversample || 1.15));
  return sharp(params.assetPath)
    .resize(targetW, targetH, { fit: 'cover', position: 'center', kernel: 'lanczos3' })
    .blur(18)
    .modulate({ saturation: 1.05, brightness: 0.62 })
    .png({ compressionLevel: 4 })
    .toBuffer();
}

/**
 * Generates a soft feathered elliptical focus mask (RGBA) so the sharp hero painting plane
 * blends organically with the slower-moving deep background plane for genuine 2.5D depth-of-field parallax.
 */
export async function renderMbDepthMaskPng(width = 1080, height = 1920): Promise<Buffer> {
  const svg = Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="depthAlpha" cx="50%" cy="43%" rx="56%" ry="52%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="1" />
          <stop offset="62%" stop-color="#FFFFFF" stop-opacity="1" />
          <stop offset="86%" stop-color="#FFFFFF" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.08" />
        </radialGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#depthAlpha)" />
    </svg>
  `);
  return sharp(svg).extractChannel('alpha').png().toBuffer();
}

/**
 * Generates a subtle warm volumetric god-ray corner glow overlay for animated breathing depth.
 */
export async function renderMbLightLeakPng(width = 1080, height = 1920, color = '#FBBF24'): Promise<Buffer> {
  const svg = Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="leakTop" cx="14%" cy="8%" r="58%">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.34" />
          <stop offset="45%" stop-color="${color}" stop-opacity="0.10" />
          <stop offset="100%" stop-color="${color}" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="leakRight" cx="92%" cy="44%" r="44%">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.18" />
          <stop offset="100%" stop-color="${color}" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#leakTop)" />
      <rect width="${width}" height="${height}" fill="url(#leakRight)" />
    </svg>
  `);
  return sharp(svg).png().toBuffer();
}

/**
 * Renders the LOCKED cinema chrome overlay (scrims + tight serif wordmark + chapter label + handle + progress bar).
 * Free of captions so kinetic phrase beats can cross-fade independently without flashing the brand header.
 */
export async function renderMbChromeOverlayPng(params: {
  sceneIndex: number;
  role: MBSceneBeat['role'];
  epic: MBEpic;
  pillar: MBPillar;
  themeId: MBMoodThemeId;
  sceneCount: number;
  width?: number;
  height?: number;
  brandWordmark?: string;
  brandHandle?: string;
}): Promise<Buffer> {
  const width = params.width || 1080;
  const height = params.height || 1920;
  const theme = MB_MOOD_THEMES[params.themeId] || MB_MOOD_THEMES.kurukshetra_ember;

  const rawWordmark = (params.brandWordmark || MB_BRAND_DEFAULTS.wordmark).toUpperCase().trim();
  const wordmark = escapeXml(rawWordmark);
  const handle = escapeXml(params.brandHandle || MB_BRAND_DEFAULTS.handle);
  const epicLabel = escapeXml(MB_EPIC_LABELS[params.epic].toUpperCase());
  const pillarLabel = escapeXml(MB_PILLAR_LABELS[params.pillar].toUpperCase());
  const isHook = params.sceneIndex === 0 || params.role === 'hook';
  const beatLabel = isHook
    ? 'UNTOLD MYSTERY'
    : params.role === 'reveal' || params.role === 'twist'
      ? 'THE REVEAL'
      : `CHAPTER ${params.sceneIndex + 1} / ${params.sceneCount}`;

  const padX = Math.round(width * 0.056);
  const topY = Math.round(height * 0.044);
  const badgeH = Math.round(height * 0.029);
  const wordmarkFontSize = Math.round(width * 0.024);
  const badgeFontSize = Math.round(width * 0.020);
  const wordmarkBoxW = Math.round(estimateWordmarkBoxWidth(rawWordmark, wordmarkFontSize) * (width / 1080));
  const chapterBoxW = Math.round(Math.max(150, beatLabel.length * badgeFontSize * 0.78 + 30) * (width / 1080));

  const footerY = Math.round(height * 0.905);
  const footerFontSize = Math.round(width * 0.022);
  const barY = Math.round(height * 0.946);
  const barW = Math.round(width - padX * 2);
  const progress = Math.min(1, (params.sceneIndex + 1) / Math.max(1, params.sceneCount));

  const svg = Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="topScrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#050403" stop-opacity="0.72" />
          <stop offset="15%" stop-color="#050403" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="botScrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="46%" stop-color="#050403" stop-opacity="0" />
          <stop offset="63%" stop-color="#070504" stop-opacity="0.54" />
          <stop offset="80%" stop-color="#050403" stop-opacity="0.86" />
          <stop offset="100%" stop-color="#030202" stop-opacity="0.96" />
        </linearGradient>
        <linearGradient id="goldLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${theme.accentColor}" stop-opacity="0" />
          <stop offset="50%" stop-color="${theme.highlightColor}" stop-opacity="0.92" />
          <stop offset="100%" stop-color="${theme.accentColor}" stop-opacity="0" />
        </linearGradient>
        <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#000000" flood-opacity="0.88" />
        </filter>
      </defs>

      <!-- Clean Full-Bleed Cinema Scrims (no dated box borders) -->
      <rect width="${width}" height="${height}" fill="url(#topScrim)" />
      <rect width="${width}" height="${height}" fill="url(#botScrim)" />

      <!-- Tight Editorial Serif Wordmark Pill (auto-sized to wordmark) -->
      <rect x="${padX}" y="${topY}" rx="7" ry="7"
            width="${wordmarkBoxW}" height="${badgeH}"
            fill="rgba(8,6,5,0.62)" stroke="${theme.accentColor}" stroke-opacity="0.55" stroke-width="1.3" />
      <rect x="${padX + 12}" y="${topY + Math.round(badgeH * 0.29)}" width="3.5" height="${Math.round(badgeH * 0.42)}" rx="2" fill="${theme.highlightColor}" />
      <text x="${padX + 26}" y="${topY + Math.round(badgeH * 0.67)}"
            font-family="Noto Serif Display, Noto Serif, Georgia, serif" font-size="${wordmarkFontSize}"
            font-weight="700" fill="#FFF8EA" letter-spacing="2.2">${wordmark}</text>

      <!-- Refined Right Chapter Pill -->
      <rect x="${width - padX - chapterBoxW}" y="${topY}" rx="7" ry="7"
            width="${chapterBoxW}" height="${badgeH}"
            fill="rgba(8,6,5,0.52)" stroke="${theme.highlightColor}" stroke-opacity="0.34" stroke-width="1.1" />
      <text x="${width - padX - Math.round(chapterBoxW / 2)}" y="${topY + Math.round(badgeH * 0.66)}" text-anchor="middle"
            font-family="Noto Sans Display, Noto Sans, sans-serif" font-size="${badgeFontSize}"
            font-weight="700" fill="${theme.highlightColor}" letter-spacing="2.0">${escapeXml(beatLabel)}</text>

      <!-- Subtle Epic / Pillar Subtitle -->
      <text x="${padX}" y="${topY + badgeH + Math.round(height * 0.020)}"
            font-family="Noto Sans Display, Noto Sans, sans-serif"
            font-size="${Math.round(width * 0.018)}" font-weight="600"
            fill="#F3E6CC" fill-opacity="0.88" letter-spacing="2.6"
            filter="url(#softGlow)">${epicLabel}&#160;&#160;•&#160;&#160;${pillarLabel}</text>

      <!-- Subtle Bottom Handle & Story Progress Bar (clear of Shorts/Reels UI) -->
      <rect x="${Math.round(width * 0.36)}" y="${footerY - Math.round(height * 0.028)}"
            width="${Math.round(width * 0.28)}" height="1.5" fill="url(#goldLine)" />
      <text x="${Math.round(width / 2)}" y="${footerY}" text-anchor="middle"
            font-family="Noto Sans Display, Noto Sans, sans-serif"
            font-size="${footerFontSize}" font-weight="600"
            fill="#F7EFE0" fill-opacity="0.86" letter-spacing="2.4"
            filter="url(#softGlow)">${handle}</text>

      <rect x="${padX}" y="${barY}" width="${barW}" height="3" rx="2" fill="rgba(255,255,255,0.22)" />
      <rect x="${padX}" y="${barY}" width="${Math.max(12, Math.round(barW * progress))}" height="3" rx="2" fill="${theme.highlightColor}" />
    </svg>
  `);

  return sharp(svg).png().toBuffer();
}

/**
 * Renders ONLY a single crisp kinetic caption beat inside the YouTube Shorts / Reels safe zone.
 * Uses xml:space="preserve" + explicit &#160; between <tspan> words so spaces NEVER collapse!
 */
export async function renderMbCaptionBeatPng(params: {
  text: string;
  highlightWords: string[];
  themeId: MBMoodThemeId;
  isHook: boolean;
  width?: number;
  height?: number;
}): Promise<Buffer> {
  const width = params.width || 1080;
  const height = params.height || 1920;
  const theme = MB_MOOD_THEMES[params.themeId] || MB_MOOD_THEMES.kurukshetra_ember;

  const highlightSet = new Set(
    (params.highlightWords || []).map((w) => w.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()).filter(Boolean)
  );
  const wordCount = (params.text || '').trim().split(/\s+/).filter(Boolean).length;
  const maxChars = width >= 1000 ? (wordCount <= 5 ? 23 : 20) : (wordCount <= 5 ? 24 : 21);
  const lines = wrapCaptionLines(params.text || '', maxChars);
  const fontSize = Math.round(width * (params.isHook ? (lines.length >= 3 ? 0.058 : 0.062) : 0.056));
  const lineHeight = Math.round(fontSize * 1.28);

  // Reels/Shorts safe center: slightly left of geometric center? Keep visually balanced inside safe inner width (82%)
  const captionCenterY = Math.round(height * 0.695);
  const captionStartY = captionCenterY - Math.round(((lines.length - 1) * lineHeight) / 2);
  const centerX = Math.round(width * 0.49);
  const ruleY = captionStartY - fontSize - Math.round(height * 0.015);

  const captionSvgLines = lines
    .map((line, lineIdx) => {
      const y = captionStartY + lineIdx * lineHeight;
      const tspans = buildSpacedCaptionTspans(line, highlightSet, theme.highlightColor, '#FFFBF2');
      return `
        <text x="${centerX}" y="${y}" text-anchor="middle" xml:space="preserve"
              font-family="Noto Sans Display, Noto Sans, Liberation Sans, sans-serif"
              font-size="${fontSize}" letter-spacing="0.4"
              filter="url(#textShadow)">${tspans}</text>
      `;
    })
    .join('\n');

  const svg = Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="goldLineCap" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${theme.accentColor}" stop-opacity="0" />
          <stop offset="50%" stop-color="${theme.highlightColor}" stop-opacity="0.95" />
          <stop offset="100%" stop-color="${theme.accentColor}" stop-opacity="0" />
        </linearGradient>
        <filter id="textShadow" x="-15%" y="-15%" width="130%" height="145%">
          <feDropShadow dx="0" dy="5" stdDeviation="8" flood-color="#000000" flood-opacity="0.94" />
          <feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="#000000" flood-opacity="0.98" />
        </filter>
      </defs>
      <rect x="${Math.round(width * 0.25)}" y="${ruleY}" width="${Math.round(width * 0.48)}" height="2.5" rx="2" fill="url(#goldLineCap)" />
      ${captionSvgLines}
    </svg>
  `);

  return sharp(svg).png().toBuffer();
}

/**
 * Combined locked overlay PNG (chrome + caption) used for instant static previews.
 */
export async function renderMbCaptionOverlayPng(params: {
  scene: MBSceneBeat;
  epic: MBEpic;
  pillar: MBPillar;
  themeId: MBMoodThemeId;
  sceneCount: number;
  width?: number;
  height?: number;
  brandWordmark?: string;
  brandHandle?: string;
}): Promise<Buffer> {
  const width = params.width || 1080;
  const height = params.height || 1920;
  const resolvedTheme =
    MB_MOOD_THEMES[params.scene.moodTheme]?.id || MB_MOOD_THEMES[params.themeId]?.id || 'kurukshetra_ember';
  const isHook = params.scene.sceneIndex === 0 || params.scene.role === 'hook';

  const [chromeBuf, captionBuf] = await Promise.all([
    renderMbChromeOverlayPng({
      sceneIndex: params.scene.sceneIndex,
      role: params.scene.role,
      epic: params.epic,
      pillar: params.pillar,
      themeId: resolvedTheme,
      sceneCount: params.sceneCount,
      width,
      height,
      brandWordmark: params.brandWordmark,
      brandHandle: params.brandHandle,
    }),
    renderMbCaptionBeatPng({
      text: params.scene.onScreenCaption || params.scene.narrationLine || '',
      highlightWords: params.scene.captionHighlightWords || [],
      themeId: resolvedTheme,
      isHook,
      width,
      height,
    }),
  ]);

  return sharp(chromeBuf)
    .composite([{ input: captionBuf, top: 0, left: 0 }])
    .png()
    .toBuffer();
}

/**
 * Generates a VERTICALLY SEAMLESS double-height ember/dust sprite (width x 2*height)
 * so scrolling y = -mod(t*speed, height) loops forever with ZERO gap or pop seam!
 */
export async function renderMbEmberTilePng(
  width = 1080,
  height = 1920,
  color = '#FBBF24',
  seed = 7,
  layer: 'far' | 'near' = 'far'
): Promise<Buffer> {
  const count = layer === 'far' ? 30 : 14;
  const circles: string[] = [];
  for (let i = 0; i < count; i++) {
    const h = Math.sin(seed * 41.3 + i * 29.7) * 43758.5453;
    const fx = h - Math.floor(h);
    const h2 = Math.sin(seed * 23.1 + i * 53.9) * 29431.1234;
    const fy = h2 - Math.floor(h2);
    const cx = Math.round(fx * width);
    const cy = Math.round(fy * height);
    const r =
      layer === 'near'
        ? (i % 3 === 0 ? 7.5 : 4.8).toFixed(1)
        : (i % 5 === 0 ? 4.2 : i % 3 === 0 ? 2.8 : 1.7).toFixed(1);
    const opacity =
      layer === 'near'
        ? (i % 3 === 0 ? 0.24 : 0.16).toFixed(2)
        : (i % 5 === 0 ? 0.36 : i % 3 === 0 ? 0.25 : 0.16).toFixed(2);
    // Duplicate particle at y and y + height for mathematically seamless vertical wrap!
    circles.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" fill-opacity="${opacity}" />`);
    circles.push(`<circle cx="${cx}" cy="${cy + height}" r="${r}" fill="${color}" fill-opacity="${opacity}" />`);
  }
  const blurSigma = layer === 'near' ? 3.8 : 1.8;
  const svg = Buffer.from(`
    <svg width="${width}" height="${height * 2}" viewBox="0 0 ${width} ${height * 2}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="emberBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="${blurSigma}" />
        </filter>
      </defs>
      <g filter="url(#emberBlur)">
        ${circles.join('')}
      </g>
    </svg>
  `);
  return sharp(svg).png().toBuffer();
}

export async function renderMbEmberLayerPng(width = 1080, height = 1920, color = '#FBBF24', seed = 7): Promise<Buffer> {
  return renderMbEmberTilePng(width, height, color, seed, 'far');
}

/**
 * Renders a full-bleed 9:16 preview PNG matching the exact composited video frame (art + locked overlay).
 */
export async function renderMbSceneFramePng(params: {
  scene: MBSceneBeat;
  assetPath: string;
  epic: MBEpic;
  pillar: MBPillar;
  themeId: MBMoodThemeId;
  sceneCount: number;
  width?: number;
  height?: number;
  brandWordmark?: string;
  brandHandle?: string;
}): Promise<Buffer> {
  const width = params.width || 1080;
  const height = params.height || 1920;
  const [backdrop, overlay] = await Promise.all([
    renderMbArtBackdropPng({
      assetPath: params.assetPath,
      cropPreset: params.scene.cropPreset,
      moodTheme: params.scene.moodTheme || params.themeId,
      width,
      height,
      oversample: 1,
    }),
    renderMbCaptionOverlayPng({
      scene: params.scene,
      epic: params.epic,
      pillar: params.pillar,
      themeId: params.themeId,
      sceneCount: params.sceneCount,
      width,
      height,
      brandWordmark: params.brandWordmark,
      brandHandle: params.brandHandle,
    }),
  ]);

  return sharp(backdrop)
    .composite([{ input: overlay, top: 0, left: 0 }])
    .png()
    .toBuffer();
}
