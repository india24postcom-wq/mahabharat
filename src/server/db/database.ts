import path from 'path';
import fs from 'fs';
import { config, ensureStorageDirectories } from '../config';
import { DEFAULT_SCORING_WEIGHTS } from '../rules/astrology_rules';
import {
  createPgliteAppDb,
  createPostgresAppDb,
  type AppDb,
  type DbEngineKind,
  type PgliteLike,
} from './app_db';
import { getPgPool, isPostgresConfigured } from '../../db/index.ts';
import {
  purgeAstrologyAndSeedMbRahasya,
  seedMbRahasyaStories,
} from '../services/mb_story_seed';
import { seedMbBuiltinVisualAssets } from '../services/mb_visual_service';
import { hashPassword } from '../core/security';

let activeAppDb: AppDb | null = null;
let activeAppDbKind: DbEngineKind = 'postgres';
let externalPostgresActive = false;
let initPromise: Promise<AppDb> | null = null;

export function getActiveAppDbKind(): DbEngineKind {
  return activeAppDbKind;
}

export function isExternalPostgresActive(): boolean {
  return externalPostgresActive;
}

export function getAppDb(): AppDb {
  if (activeAppDb) return activeAppDb;
  if (isPostgresConfigured()) {
    activeAppDbKind = 'postgres';
    externalPostgresActive = true;
    activeAppDb = createPostgresAppDb(getPgPool());
    return activeAppDb;
  }
  throw new Error(
    'PostgreSQL database is not initialized yet. Call await initAppDatabase() at startup or set DATABASE_URL / POSTGRES_* env vars.'
  );
}

export function setActiveAppDbEngine(_kind: DbEngineKind): AppDb {
  if (!isPostgresConfigured() && !activeAppDb) {
    throw new Error(
      'PostgreSQL-only mode: set DATABASE_URL or POSTGRES_HOST/POSTGRES_DB in .env.'
    );
  }
  if (isPostgresConfigured()) {
    activeAppDbKind = 'postgres';
    externalPostgresActive = true;
    activeAppDb = createPostgresAppDb(getPgPool());
  }
  return activeAppDb!;
}

export async function initAppDatabase(options?: {
  pgliteDataDir?: string;
  forceReset?: boolean;
}): Promise<AppDb> {
  if (options?.forceReset) {
    if (activeAppDb && !externalPostgresActive) {
      await activeAppDb.close().catch(() => undefined);
    }
    activeAppDb = null;
    externalPostgresActive = false;
    initPromise = null;
  }
  if (activeAppDb && !initPromise) return activeAppDb;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    ensureStorageDirectories();
    let appDb: AppDb;

    if (isPostgresConfigured()) {
      appDb = createPostgresAppDb(getPgPool());
      externalPostgresActive = true;
      activeAppDbKind = 'postgres';
    } else if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'PostgreSQL is required in production. Set DATABASE_URL or POSTGRES_HOST/POSTGRES_DB/POSTGRES_USER/POSTGRES_PASSWORD in .env.'
      );
    } else {
      // Development preview sandbox without an external PostgreSQL daemon:
      // run genuine embedded PostgreSQL 16 (PGlite) on the exact same schema & query layer.
      const dataDir = options?.pgliteDataDir ?? path.join(config.storageDir, 'pgdata');
      if (dataDir !== 'memory://') {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const { PGlite } = await import('@electric-sql/pglite');
      const pgLite = (await PGlite.create(dataDir)) as unknown as PgliteLike;
      appDb = createPgliteAppDb(pgLite);
      externalPostgresActive = false;
      activeAppDbKind = 'postgres';
    }

    activeAppDb = appDb;
    await initPostgresSchema(appDb);
    await seedInitialDataPg(appDb);
    await seedMbRahasyaStories(appDb);
    await seedMbBuiltinVisualAssets(appDb);
    await purgeAstrologyAndSeedMbRahasya(appDb);
    await appDb.run(
      `INSERT INTO app_settings (key, value, updated_at)
       VALUES ('brand_expansion_seed_complete_v1', ?, NOW())
       ON CONFLICT(key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      JSON.stringify({ seededAt: new Date().toISOString(), onlyBrand: 'mb_rahasya' })
    );
    return appDb;
  })();

  try {
    return await initPromise;
  } catch (err) {
    initPromise = null;
    activeAppDb = null;
    externalPostgresActive = false;
    throw err;
  }
}

export async function initPostgresSchema(pgDb: AppDb): Promise<void> {
  const schemaPath = path.resolve(process.cwd(), 'deployment/postgres/schema.sql');
  if (!fs.existsSync(schemaPath)) {
    throw new Error(`PostgreSQL schema file not found: ${schemaPath}`);
  }
  const sql = fs.readFileSync(schemaPath, 'utf-8');
  await pgDb.exec(sql);

  // Idempotent additive v2 backfills (never overwrite explicit values)
  await pgDb.exec(`
    UPDATE render_jobs rj
    SET brand_group_id = (rj.input_manifest->>'brandGroupId')::BIGINT
    WHERE rj.brand_group_id IS NULL
      AND (rj.input_manifest->>'brandGroupId') ~ '^[0-9]+$'
      AND EXISTS (SELECT 1 FROM brand_groups bg WHERE bg.id = (rj.input_manifest->>'brandGroupId')::BIGINT);

    UPDATE automation_logs al
    SET brand_group_id = sap.brand_group_id
    FROM social_account_profiles sap
    WHERE al.brand_group_id IS NULL
      AND al.account_id = sap.id
      AND sap.brand_group_id IS NOT NULL;

    UPDATE publish_attempts pa
    SET brand_group_id = sap.brand_group_id
    FROM social_account_profiles sap
    WHERE pa.brand_group_id IS NULL
      AND pa.account_id = sap.id
      AND sap.brand_group_id IS NOT NULL;

    UPDATE social_account_profiles sap
    SET last_published_at = sub.max_pub
    FROM (
      SELECT account_id, MAX(published_at) AS max_pub
      FROM social_publish_queue
      WHERE status = 'PUBLISHED' AND published_at IS NOT NULL AND account_id IS NOT NULL
      GROUP BY account_id
    ) sub
    WHERE sap.id = sub.account_id
      AND sap.last_published_at IS NULL;
  `);
}

export async function createInMemoryPostgresDb(options?: {
  seed?: boolean;
  seedBrands?: boolean;
}): Promise<AppDb> {
  const { PGlite } = await import('@electric-sql/pglite');
  const pgLite = (await PGlite.create('memory://')) as unknown as PgliteLike;
  const appDb = createPgliteAppDb(pgLite);
  await initPostgresSchema(appDb);
  if (options?.seed) {
    await seedInitialDataPg(appDb);
  }
  if (options?.seedBrands) {
    await ensureAllBrandsAndExpansionSeeded(appDb);
  }
  return appDb;
}

export async function seedInitialDataPg(db: AppDb): Promise<void> {
  // Ensure default admin account admin@admin.com with password Admin@12345
  try {
    const adminHash = await hashPassword('Admin@12345');
    await db.run(
      `INSERT INTO users (email, full_name, password_hash, role, is_active)
       VALUES (?, ?, ?, 'admin', 1)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'admin', is_active = 1`,
      'admin@admin.com',
      'Administrator',
      adminHash
    );
  } catch {
    // ignore if table doesn't exist yet
  }

  // 1. Default Locations (Ludhiana primary default)
  const locCount = await db.get<{ c: number }>('SELECT COUNT(*) AS c FROM locations');
  if (!locCount || Number(locCount.c) === 0) {
    const locs = [
      ['ludhiana-in', 'Ludhiana', 'Punjab', 'India', 30.900965, 75.857277, 247, 'Asia/Kolkata', 1],
      ['new-delhi-in', 'New Delhi', 'Delhi', 'India', 28.613939, 77.209021, 216, 'Asia/Kolkata', 0],
      ['varanasi-in', 'Varanasi', 'Uttar Pradesh', 'India', 25.317645, 82.973914, 81, 'Asia/Kolkata', 0],
      ['mumbai-in', 'Mumbai', 'Maharashtra', 'India', 19.075984, 72.877656, 14, 'Asia/Kolkata', 0],
      ['jaipur-in', 'Jaipur', 'Rajasthan', 'India', 26.912434, 75.787271, 431, 'Asia/Kolkata', 0],
      ['bengaluru-in', 'Bengaluru', 'Karnataka', 'India', 12.971599, 77.594563, 920, 'Asia/Kolkata', 0],
      ['london-uk', 'London', 'England', 'United Kingdom', 51.507351, -0.127758, 11, 'Europe/London', 0],
      ['new-york-us', 'New York', 'New York', 'United States', 40.712775, -74.005973, 10, 'America/New_York', 0],
    ];
    for (const l of locs) {
      await db.run(
        `INSERT INTO locations (id, name, state, country, latitude, longitude, elevation, timezone, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO NOTHING`,
        ...l
      );
    }
  }

  // 2. Default App Settings (PostgreSQL-only mode)
  const defaultSettings: Record<string, unknown> = {
    brand: {
      name: 'MB Rahasya',
      website: 'https://mbrahasya.com',
      tagline: 'Ramayana, Mahabharata & Epic Connections',
      defaultLanguage: 'en',
      logoAssetId: null,
      watermarkEnabled: false,
      watermarkPosition: 'top_right',
      watermarkOpacity: 0.85,
      watermarkScale: 'medium',
      frameStyle: 'temple_toran',
    },
    astronomy: {
      ayanamsa: 'LAHIRI',
      nodeMode: 'true',
      defaultLocationId: 'ludhiana-in',
      timezone: 'Asia/Kolkata',
    },
    video: {
      defaultFormat: 'vertical',
      defaultTheme: 'Vedic Broadcast Reel',
      defaultAnimation: 'cinematic',
      fps: 24,
      bitrate: '4M',
      slideDurationSec: 4,
      subtitlesEnabled: true,
    },
    videoDesign: {
      defaultTemplateId: 'vedic_broadcast_reel',
      defaultVerticalTemplateId: 'vedic_broadcast_reel',
      defaultAnimationId: 'cinematic',
      currentTemplateId: 'vedic_broadcast_reel',
      currentAnimationId: 'cinematic',
      presenterEnabled: true,
      presenterAssetId: null,
      ctaTagline: 'अपने दिन को सकारात्मक बनाएं... सही जानकारी के साथ!',
      ctaSubscribeLabel: 'SUBSCRIBE',
      ctaSubscribeSub: 'for Daily Horoscope',
      showSubscribeCta: true,
    },
    voice: {
      provider: 'edge_neural_swara',
      mithiVoiceHi: 'vaidehi',
      mithiVoiceEn: 'vaidehi',
      tone: 'energetic_hook',
      language: 'hi',
      speed: 1.15,
      pitch: 0,
      volume: 1.0,
      pronunciationDictionary: {
        'दशमार्ग': 'दशा मार्ग',
        'राहुकाल': 'राहु-काल',
        'अभिजीत': 'अभि-जीत',
        'पंचांग': 'पंचांग',
      },
    },
    automation: {
      enabled: false,
      scheduleTimeLocal: '05:30',
      timezone: 'Asia/Kolkata',
      autoApprove: true,
      autoGenerateVideos: true,
      autoScheduleSocial: false,
      autoExportZip: true,
      retentionDays: 30,
      enabledTypes: ['panchang', 'rashifal', 'numerology', 'captions', 'articles'],
    },
    autopilot: {
      enabled: false,
      emergencyStop: false,
      dryRun: true,
      requireManualApproval: true,
      windowStartIst: '06:00',
      windowEndIst: '20:00',
      generationLeadTimeIst: '05:15',
      autoGenerateVideos: true,
      autoGenerateCarousels: true,
      autoGenerateImages: true,
      enabledLanguages: ['hi', 'en', 'common'],
      enabledContentTypes: ['panchang', 'rashifal', 'numerology', 'knowledge'],
      signMode: 'all12',
      ttsMode: 'hybrid',
      youtubeDailyQuotaLimit: 10000,
    },
    uniqueness: {
      defaultCooldownDays: 14,
      similarityWarnThreshold: 0.45,
      protectApprovedFromOverwrite: true,
    },
    scoringWeights: DEFAULT_SCORING_WEIGHTS,
    database_backend: {
      mode: 'postgres',
      updatedAt: new Date().toISOString(),
      updatedBy: 'system',
    },
  };
  for (const [k, v] of Object.entries(defaultSettings)) {
    await db.run(
      `INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO NOTHING`,
      k,
      JSON.stringify(v)
    );
  }

  // 3. Astrology phrases, knowledge library & Rashifal categories intentionally removed.
  // MB Rahasya seeds its own 36 designs, 60 Hinglish hooks, 12 stories & 6 paintings via purgeAstrologyAndSeedMbRahasya().

  // 7. One-time alignment: video fps default = 24
  const fpsMigrated = await db.get<{ value: string }>(
    `SELECT value FROM app_settings WHERE key = 'video_fps_24_migrated_v1'`
  );
  if (!fpsMigrated) {
    const videoRow = await db.get<{ value: string }>(`SELECT value FROM app_settings WHERE key = 'video'`);
    if (videoRow) {
      try {
        const parsed = JSON.parse(videoRow.value) as Record<string, unknown>;
        if (parsed.fps === 30) {
          parsed.fps = 24;
          await db.run(`UPDATE app_settings SET value = ?, updated_at = NOW() WHERE key = 'video'`, JSON.stringify(parsed));
        }
      } catch {
        // leave malformed settings untouched
      }
    }
    await db.run(
      `INSERT INTO app_settings (key, value, updated_at) VALUES ('video_fps_24_migrated_v1', ?, NOW())
       ON CONFLICT(key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      JSON.stringify({ migratedAt: new Date().toISOString(), fps: 24 })
    );
  }
}

export async function pruneNonRashifalBrands(appDb: AppDb): Promise<void> {
  // Remove obsolete brand-exclusive tables from any pre-existing database
  await appDb.exec(`
    DROP TABLE IF EXISTS dosh_upay_entries CASCADE;
    DROP TABLE IF EXISTS vastu_rules_entries CASCADE;
    DROP TABLE IF EXISTS palmistry_entries CASCADE;
  `);

  const nonRashifalBrands = await appDb.all<{ id: number; category_id: number | null }>(
    `SELECT id, category_id FROM brand_groups
     WHERE NOT (
       group_key = 'brand_rashifal'
       OR LOWER(name) = 'rashifal'
       OR content_types_json::text = '["rashifal"]'
     )`
  );
  const nonRashifalIds = nonRashifalBrands.map((b) => Number(b.id)).filter((n) => Number.isFinite(n));

  const nonRashifalCats = await appDb.all<{ id: number }>(
    `SELECT id FROM content_categories WHERE slug != 'rashifal'`
  );
  const nonRashifalCatIds = nonRashifalCats.map((c) => Number(c.id)).filter((n) => Number.isFinite(n));

  await appDb.transaction(async (tx) => {
    if (nonRashifalIds.length > 0) {
      const ph = nonRashifalIds.map(() => '?').join(', ');
      const acctRows = await tx.all<{ id: number }>(
        `SELECT id FROM social_account_profiles WHERE brand_group_id IN (${ph})`,
        ...nonRashifalIds
      );
      const acctIds = acctRows.map((a) => Number(a.id)).filter((n) => Number.isFinite(n));

      if (acctIds.length > 0) {
        const aph = acctIds.map(() => '?').join(', ');
        await tx.run(
          `DELETE FROM publish_step_events WHERE attempt_id IN (SELECT id FROM publish_attempts WHERE account_id IN (${aph}) OR brand_group_id IN (${ph}))`,
          ...acctIds,
          ...nonRashifalIds
        ).catch(() => undefined);
        await tx.run(
          `DELETE FROM publish_attempts WHERE account_id IN (${aph}) OR brand_group_id IN (${ph})`,
          ...acctIds,
          ...nonRashifalIds
        ).catch(() => undefined);
        await tx.run(
          `DELETE FROM social_publish_queue WHERE account_id IN (${aph}) OR brand_group_id IN (${ph})`,
          ...acctIds,
          ...nonRashifalIds
        ).catch(() => undefined);
        await tx.run(
          `DELETE FROM automation_logs WHERE account_id IN (${aph}) OR brand_group_id IN (${ph})`,
          ...acctIds,
          ...nonRashifalIds
        ).catch(() => undefined);
        await tx.run(
          `DELETE FROM social_account_profiles WHERE id IN (${aph})`,
          ...acctIds
        ).catch(() => undefined);
      } else {
        await tx.run(
          `DELETE FROM publish_step_events WHERE attempt_id IN (SELECT id FROM publish_attempts WHERE brand_group_id IN (${ph}))`,
          ...nonRashifalIds
        ).catch(() => undefined);
        await tx.run(
          `DELETE FROM publish_attempts WHERE brand_group_id IN (${ph})`,
          ...nonRashifalIds
        ).catch(() => undefined);
        await tx.run(
          `DELETE FROM social_publish_queue WHERE brand_group_id IN (${ph})`,
          ...nonRashifalIds
        ).catch(() => undefined);
        await tx.run(
          `DELETE FROM automation_logs WHERE brand_group_id IN (${ph})`,
          ...nonRashifalIds
        ).catch(() => undefined);
      }

      await tx.run(
        `DELETE FROM render_jobs WHERE brand_group_id IN (${ph})`,
        ...nonRashifalIds
      ).catch(() => undefined);
      await tx.run(
        `DELETE FROM brand_designs WHERE brand_group_id IN (${ph})`,
        ...nonRashifalIds
      ).catch(() => undefined);
      await tx.run(
        `DELETE FROM phrases WHERE brand_group_id IN (${ph})`,
        ...nonRashifalIds
      ).catch(() => undefined);
      await tx.run(
        `DELETE FROM brand_groups WHERE id IN (${ph})`,
        ...nonRashifalIds
      ).catch(() => undefined);
    }

    // Remove any non-Rashifal design IDs from remaining brand_designs (e.g. pn_*, nm_*, du_*, vs_*, pm_*)
    await tx.run(
      `DELETE FROM brand_designs
       WHERE template_id LIKE 'pn_%'
          OR template_id LIKE 'nm_%'
          OR template_id LIKE 'du_%'
          OR template_id LIKE 'vs_%'
          OR template_id LIKE 'pm_%'`
    ).catch(() => undefined);

    // Remove non-Rashifal hooks that may not have brand_group_id set
    await tx.run(
      `DELETE FROM phrases
       WHERE phrase_key LIKE 'B8_X300_%'
          OR phrase_key LIKE 'B9_X300_%'
          OR phrase_key LIKE 'du_%'
          OR phrase_key LIKE 'vs_%'
          OR phrase_key LIKE 'pm_%'`
    ).catch(() => undefined);

    // Remove non-Rashifal categories and category designs
    if (nonRashifalCatIds.length > 0) {
      const cph = nonRashifalCatIds.map(() => '?').join(', ');
      await tx.run(
        `DELETE FROM category_designs WHERE category_id IN (${cph})`,
        ...nonRashifalCatIds
      ).catch(() => undefined);
      await tx.run(
        `DELETE FROM phrases WHERE brand_category_id IN (${cph})`,
        ...nonRashifalCatIds
      ).catch(() => undefined);
      await tx.run(
        `DELETE FROM content_categories WHERE id IN (${cph})`,
        ...nonRashifalCatIds
      ).catch(() => undefined);
    }

    // Remove obsolete seed markers
    await tx.run(
      `DELETE FROM app_settings WHERE key IN ('dosh_upay_v4_sanskrit_v1', 'vastu_design_names_v1', 'vastu_v3_zoning_v1')`
    ).catch(() => undefined);
  });
}

export async function ensureAllBrandsAndExpansionSeeded(appDb: AppDb): Promise<void> {
  await seedMbRahasyaStories(appDb);
  await seedMbBuiltinVisualAssets(appDb);
  await purgeAstrologyAndSeedMbRahasya(appDb);
}
