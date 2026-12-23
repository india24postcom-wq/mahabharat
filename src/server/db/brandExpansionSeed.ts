import type { AppDb } from './app_db';
import {
  BrandExpansionSlug,
  getBrandExpansionTemplateIdsBySlug,
  isBrandExpansionTemplateId,
} from '../../shared/brandDesignExpansion';
import { KEPT_LORD_KEY_SET } from '../../shared/templateRotation';
import { TEMPLATE_LIST } from '../../shared/videoDesignSystem';
import { buildAllBrandExpansionHooks } from './brandExpansionHooks';

async function ensureCategoryAndLinkBrand(
  db: AppDb,
  slug: string,
  name: string,
  description: string,
  brandId: number
): Promise<number | null> {
  await db.run(
    `INSERT OR IGNORE INTO content_categories (slug, name, content_source, description, is_active)
     VALUES (?, ?, ?, ?, 1)`,
    [slug, name, slug, description]
  );

  const catRow = await db.get<{ id: number; assigned_brand_id: number | null }>(
    `SELECT id, assigned_brand_id FROM content_categories WHERE slug = ? LIMIT 1`,
    [slug]
  );

  if (!catRow) return null;

  if (catRow.assigned_brand_id === null || catRow.assigned_brand_id === brandId) {
    await db.run(`UPDATE content_categories SET assigned_brand_id = ?, updated_at = datetime('now') WHERE id = ?`, [
      brandId,
      catRow.id,
    ]);
    await db.run(
      `UPDATE brand_groups SET category_id = ?, updated_at = datetime('now') WHERE id = ? AND category_id IS NULL`,
      [catRow.id, brandId]
    );
  }
  return catRow.id;
}

async function seedBase72Templates(db: AppDb, brandId: number, brandName: string): Promise<void> {
  const baseTemplates = TEMPLATE_LIST.filter(
    (t) => KEPT_LORD_KEY_SET.has(t.deityKey) && !isBrandExpansionTemplateId(t.id)
  );
  await db.transaction(async (tx) => {
    for (const tpl of baseTemplates) {
      const existing = await tx.get<{ design_key: string }>(
        `SELECT design_key FROM brand_designs WHERE brand_group_id = ? AND template_id = ? LIMIT 1`,
        [brandId, tpl.id]
      );
      if (existing) continue;
      await tx.run(
        `INSERT OR IGNORE INTO brand_designs (
          design_key, brand_group_id, template_id, display_name, deity_key, is_light_theme, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [
          `b${brandId}:${tpl.id}`,
          brandId,
          tpl.id,
          `${tpl.name} (${brandName})`,
          tpl.deityKey,
          tpl.colors.isLightTheme ? 1 : 0,
        ]
      );
    }
  });
}

export async function ensureRashifalBrandAndBaseDesigns(db: AppDb): Promise<number> {
  const existingBrand = await db.get<{ id: number }>(
    `SELECT id FROM brand_groups WHERE group_key = 'brand_rashifal' OR LOWER(name) = 'rashifal' OR content_types_json = '["rashifal"]' LIMIT 1`
  );

  let brandId = existingBrand?.id;
  if (!brandId) {
    await db.run(
      `INSERT OR IGNORE INTO content_categories (slug, name, content_source, description, is_active)
       VALUES ('rashifal', 'Rashifal', 'rashifal', 'Daily zodiac forecasts, videos, carousels, images, and 3-Rashi hooks.', 1)`
    );
    const catRow = await db.get<{ id: number }>(`SELECT id FROM content_categories WHERE slug = 'rashifal' LIMIT 1`);

    const info = await db.run(
      `INSERT INTO brand_groups (
        group_key, name, language_scope, content_types_json, sign_mode, video_format,
        voice_provider, include_videos, include_carousels, include_images, is_enabled,
        notes, category_id, auto_generate_enabled, auto_post_enabled,
        brand_wordmark, handle_label, website_label, cta_tagline, cta_subscribe_label,
        cta_subscribe_sub, hashtag_base, rotation_pool, rotation_lord_key,
        avoid_same_day_repeats, avoid_prev_day_streak
      ) VALUES (
        'brand_rashifal', 'Rashifal', 'common', '["rashifal"]', 'triple4', 'vertical',
        'edge_neural_swara', 1, 1, 1, 1,
        'Daily 12 Rashi Forecasts & 3-Rashi Reel Broadcasts.', ?, 0, 0,
        'Rashifal', '@rashifal', 'rashifal.com', 'दैनिक सटीक राशिफल · 12 राशियां', 'FOLLOW',
        'Daily Rashifal', '#Rashifal', 'all', 'all', 1, 1
      )`,
      [catRow?.id ?? null]
    );
    brandId = Number(info.lastInsertRowid);
  }

  await ensureCategoryAndLinkBrand(
    db,
    'rashifal',
    'Rashifal',
    'Daily zodiac forecasts, videos, carousels, images, and 3-Rashi hooks.',
    brandId
  );
  await seedBase72Templates(db, brandId, 'Rashifal');

  return brandId;
}

export function resolveBrandExpansionSlug(
  brandName?: string | null,
  contentTypesJson?: string | null
): BrandExpansionSlug | null {
  const nameLower = (brandName || '').trim().toLowerCase();
  if (nameLower.includes('rashifal')) return 'rashifal';

  if (contentTypesJson) {
    try {
      const types = JSON.parse(contentTypesJson) as unknown;
      if (Array.isArray(types)) {
        const lower = types.map((t) => String(t).toLowerCase());
        if (lower.length === 1 && lower[0] === 'rashifal') {
          return 'rashifal';
        }
      }
    } catch {
      // Ignore malformed JSON; return null safely.
    }
  }
  return null;
}

/**
 * Idempotently seeds Rashifal's 300 exclusive designs and 600 bilingual 3-Rashi hooks.
 * Safe to call on every server boot (zero duplicates).
 */
export async function seedBrandExpansionPacks(
  db: AppDb,
  options?: { brandGroupId?: number; reactivateExisting?: boolean }
): Promise<{ designsInserted: number; hooksInserted: number; entriesInserted: number; brandsProcessed: number }> {
  const rows = options?.brandGroupId
    ? await db.all<{
        id: number;
        name: string;
        content_types_json: string | null;
      }>(`SELECT id, name, content_types_json FROM brand_groups WHERE id = ?`, [options.brandGroupId])
    : await db.all<{
        id: number;
        name: string;
        content_types_json: string | null;
      }>(`SELECT id, name, content_types_json FROM brand_groups ORDER BY id`);

  if (rows.length === 0) {
    return { designsInserted: 0, hooksInserted: 0, entriesInserted: 0, brandsProcessed: 0 };
  }

  const templateMap = new Map<string, (typeof TEMPLATE_LIST)[number]>(
    TEMPLATE_LIST.map((t) => [t.id, t])
  );
  const allHooks = buildAllBrandExpansionHooks();

  const insertDesignIgnoreSql = `
    INSERT OR IGNORE INTO brand_designs (
      design_key, brand_group_id, template_id, display_name, deity_key, is_light_theme, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, 1)
  `;
  const insertDesignRestoreSql = `
    INSERT INTO brand_designs (
      design_key, brand_group_id, template_id, display_name, deity_key, is_light_theme, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(design_key) DO UPDATE SET is_active = 1, updated_at = datetime('now')
  `;

  const existsDesignByPairSql = `
    SELECT design_key FROM brand_designs WHERE brand_group_id = ? AND template_id = ? LIMIT 1
  `;

  const insertHookIgnoreSql = `
    INSERT OR IGNORE INTO phrases (
      phrase_key, language, category, sentiment, planet, house, text, tags, cooldown_days, brand_group_id, is_active
    ) VALUES (?, ?, ?, ?, NULL, NULL, ?, ?, ?, ?, 1)
  `;

  let designsInserted = 0;
  let hooksInserted = 0;
  let brandsProcessed = 0;

  await db.transaction(async (tx) => {
    for (const brand of rows) {
      const slug = resolveBrandExpansionSlug(brand.name, brand.content_types_json);
      if (!slug) continue;
      brandsProcessed += 1;

      const templateIds = getBrandExpansionTemplateIdsBySlug(slug);
      for (const tplId of templateIds) {
        const tpl = templateMap.get(tplId);
        if (!tpl) continue;
        const designKey = `b${brand.id}:${tpl.id}`;
        if (options?.reactivateExisting) {
          const prev = await tx.get<{ design_key: string; is_active: number }>(
            `SELECT design_key, is_active FROM brand_designs WHERE brand_group_id = ? AND template_id = ? LIMIT 1`,
            [brand.id, tpl.id]
          );
          if (prev) {
            await tx.run(`UPDATE brand_designs SET is_active = 1, updated_at = datetime('now') WHERE design_key = ?`, [
              prev.design_key,
            ]);
            if (!prev.is_active) designsInserted += 1;
          } else {
            await tx.run(insertDesignRestoreSql, [
              designKey,
              brand.id,
              tpl.id,
              `${tpl.name} (${brand.name})`,
              tpl.deityKey,
              tpl.colors.isLightTheme ? 1 : 0,
            ]);
            designsInserted += 1;
          }
        } else {
          if (await tx.get(existsDesignByPairSql, [brand.id, tpl.id])) continue;
          const r = await tx.run(insertDesignIgnoreSql, [
            designKey,
            brand.id,
            tpl.id,
            `${tpl.name} (${brand.name})`,
            tpl.deityKey,
            tpl.colors.isLightTheme ? 1 : 0,
          ]);
          designsInserted += r.changes;
        }
      }

      const brandHooks = allHooks.filter((h) => h.brandSlug === slug);
      for (const h of brandHooks) {
        const r = await tx.run(insertHookIgnoreSql, [
          h.phrase_key,
          h.language,
          h.category,
          h.sentiment,
          h.text,
          JSON.stringify(h.tags),
          h.cooldown_days,
          brand.id,
        ]);
        hooksInserted += r.changes;
      }
    }
  });

  return { designsInserted, hooksInserted, entriesInserted: 0, brandsProcessed };
}
