import assert from 'node:assert/strict';
import test from 'node:test';
import type { AppDb } from './app_db';
import { createInMemoryPostgresDb } from './database';
import { resolveBrandExpansionSlug, seedBrandExpansionPacks } from './brandExpansionSeed';
import { importBrandDesignPack } from '../services/brand_studio_service';

async function makeFreshTempDb(): Promise<{ db: AppDb; cleanup: () => Promise<void> }> {
  const db = await createInMemoryPostgresDb({ seed: true, seedBrands: true });
  return {
    db,
    cleanup: async () => {
      await db.close();
    },
  };
}

test('resolveBrandExpansionSlug maps only Rashifal strictly and ignores other brands', () => {
  assert.equal(resolveBrandExpansionSlug('Rashifal', '["rashifal"]'), 'rashifal');
  assert.equal(resolveBrandExpansionSlug('Daily Panchang', null), null);
  assert.equal(resolveBrandExpansionSlug('Ank Jyotish', '["numerology"]'), null);
  assert.equal(resolveBrandExpansionSlug('Dosh & Upay', '["dosh_upay"]'), null);
  assert.equal(resolveBrandExpansionSlug('Vastu & Daily Life Rules', '["vastu"]'), null);
  assert.equal(resolveBrandExpansionSlug('Palmistry & Hand Secrets', '["palmistry"]'), null);
  assert.equal(resolveBrandExpansionSlug('Vedic Wisdom', '["knowledge"]'), null);
  assert.equal(resolveBrandExpansionSlug('Custom Mix', '["rashifal","panchang"]'), null);
});

test('seedBrandExpansionPacks seeds only Rashifal (372 designs, 600 hooks) idempotently', async () => {
  const { db, cleanup } = await makeFreshTempDb();
  try {
    const allBrands = await db.all<{ id: number; group_key: string }>(`SELECT id, group_key FROM brand_groups`);
    assert.equal(allBrands.length, 1, 'Only Rashifal brand should exist');
    assert.equal(allBrands[0].group_key, 'brand_rashifal');

    const rfBrand = await db.get<{ id: number; category_id: number | null }>(
      `SELECT id, category_id FROM brand_groups WHERE group_key = 'brand_rashifal'`
    );
    assert.ok(rfBrand?.id, 'Rashifal brand should be auto-seeded');
    assert.ok(rfBrand?.category_id, 'Rashifal brand should have linked category_id');

    const countDesigns = async (id: number, like: string) =>
      Number((await db.get<{ c: number }>(`SELECT COUNT(*) AS c FROM brand_designs WHERE brand_group_id = ? AND template_id LIKE ?`, id, like))?.c ?? 0);
    const countAllActiveDesigns = async (id: number) =>
      Number((await db.get<{ c: number }>(`SELECT COUNT(*) AS c FROM brand_designs WHERE brand_group_id = ? AND is_active = 1`, id))?.c ?? 0);
    const countHooks = async (id: number, lang: string) =>
      Number((await db.get<{ c: number }>(`SELECT COUNT(*) AS c FROM phrases WHERE brand_group_id = ? AND language = ? AND is_active = 1`, id, lang))?.c ?? 0);

    assert.equal(await countAllActiveDesigns(rfBrand.id), 372);
    assert.equal(await countDesigns(rfBrand.id, 'rf_%'), 300);
    assert.equal(await countDesigns(rfBrand.id, 'pn_%'), 0);
    assert.equal(await countDesigns(rfBrand.id, 'nm_%'), 0);
    assert.equal(await countDesigns(rfBrand.id, 'du_%'), 0);
    assert.equal(await countDesigns(rfBrand.id, 'vs_%'), 0);
    assert.equal(await countDesigns(rfBrand.id, 'pm_%'), 0);
    assert.equal(await countHooks(rfBrand.id, 'hi'), 300);
    assert.equal(await countHooks(rfBrand.id, 'en'), 300);

    // Re-running seedBrandExpansionPacks on boot is an idempotent zero-insert no-op
    const rerun = await seedBrandExpansionPacks(db);
    assert.equal(rerun.designsInserted, 0);
    assert.equal(rerun.hooksInserted, 0);
    assert.equal(rerun.entriesInserted, 0);

    // Simulate clearing all Rashifal designs and restoring via all372 button
    await db.run(`DELETE FROM brand_designs WHERE brand_group_id = ?`, rfBrand.id);
    const restored = await importBrandDesignPack(db, rfBrand.id, 'all372');
    assert.equal(restored.added, 372);
    assert.equal(restored.totalActive, 372);
    assert.equal(await countDesigns(rfBrand.id, 'rf_%'), 300);
  } finally {
    await cleanup();
  }
});
