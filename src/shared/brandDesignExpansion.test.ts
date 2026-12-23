import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import {
  computeHexContrastRatio,
  getBrandExpansionTemplateIdsBySlug,
  isBrandExpansionTemplateId,
} from './brandDesignExpansion';
import { BACKDROP_SCENE_PREFIX_MAP, TEMPLATE_LIST, VIDEO_TEMPLATES } from './videoDesignSystem';
import { selectStarterDesignTemplateIds } from './brandIsolation';

test('global catalog holds 372 unique templates (72 base + 300 Rashifal exclusive)', () => {
  assert.equal(TEMPLATE_LIST.length, 372);
  assert.equal(selectStarterDesignTemplateIds('all72').length, 72);
  assert.equal(selectStarterDesignTemplateIds('light36').length, 36);
  assert.equal(selectStarterDesignTemplateIds('dark36').length, 36);

  const rf = getBrandExpansionTemplateIdsBySlug('rashifal');
  assert.equal(rf.length, 300);

  for (const id of rf) {
    assert.equal(isBrandExpansionTemplateId(id), true);
    assert.ok(VIDEO_TEMPLATES[id as keyof typeof VIDEO_TEMPLATES], `Missing template ${id}`);
  }
});

test('all 372 templates have unique ids, codes, English names, and Hindi names', () => {
  const ids = new Set<string>();
  const codes = new Set<string>();
  const names = new Set<string>();
  const hindiNames = new Set<string>();
  for (const t of TEMPLATE_LIST) {
    assert.equal(ids.has(t.id), false, `Duplicate id: ${t.id}`);
    assert.equal(codes.has(t.code), false, `Duplicate code: ${t.code} (${t.id})`);
    assert.equal(names.has(t.name), false, `Duplicate name: ${t.name}`);
    assert.equal(hindiNames.has(t.hindiName), false, `Duplicate hindiName: ${t.hindiName}`);
    ids.add(t.id);
    codes.add(t.code);
    names.add(t.name);
    hindiNames.add(t.hindiName);
  }
});

test('Rashifal expansion pack has 150 light, 150 dark, 50 per slot, and all 12 exclusive backdrop assets exist', () => {
  const imgDir = path.resolve(process.cwd(), 'src/assets/images');
  const files = fs.readdirSync(imgDir);

  const ids = getBrandExpansionTemplateIdsBySlug('rashifal');
  const tpls = ids.map((id) => VIDEO_TEMPLATES[id as keyof typeof VIDEO_TEMPLATES]);
  const lightCount = tpls.filter((t) => t.colors.isLightTheme).length;
  const darkCount = tpls.filter((t) => !t.colors.isLightTheme).length;
  assert.equal(lightCount, 150, 'rashifal light count');
  assert.equal(darkCount, 150, 'rashifal dark count');

  const deityCounts = new Map<string, number>();
  const backdropKeys = new Set<string>();
  for (const t of tpls) {
    deityCounts.set(t.deityKey, (deityCounts.get(t.deityKey) || 0) + 1);
    assert.ok(t.backdropKey, `Missing backdropKey on ${t.id}`);
    backdropKeys.add(t.backdropKey!);
  }
  assert.equal(deityCounts.size, 6, 'rashifal deities');
  for (const [deity, c] of deityCounts) {
    assert.equal(c, 50, `rashifal deity ${deity} count`);
  }
  assert.equal(backdropKeys.size, 12, 'rashifal backdrops');

  for (const bk of backdropKeys) {
    const prefix = BACKDROP_SCENE_PREFIX_MAP[bk as keyof typeof BACKDROP_SCENE_PREFIX_MAP];
    assert.ok(prefix, `Missing prefix for ${bk}`);
    assert.ok(
      files.some((f) => f.startsWith(prefix) && /\.(jpg|jpeg|png)$/i.test(f)),
      `Missing image asset for backdrop ${bk} (${prefix})`
    );
  }
});

test('all 300 Rashifal expansion designs satisfy WCAG AA+ contrast for headings, body, badges, and subtitles', () => {
  const expansion = TEMPLATE_LIST.filter((t) => isBrandExpansionTemplateId(t.id));
  assert.equal(expansion.length, 300);
  for (const t of expansion) {
    const c = t.colors;
    const headRatio = computeHexContrastRatio(c.textHeading, c.surfaceCard);
    const bodyRatio = computeHexContrastRatio(c.textBody, c.surfaceCard);
    const badgeRatio = computeHexContrastRatio(c.badgeText, c.badgeBg);
    const numBadgeRatio = computeHexContrastRatio(c.numberBadgeText, c.numberBadgeBg);
    const subRatio = computeHexContrastRatio(c.subtitleText, c.subtitleBoxBg);
    assert.ok(headRatio >= 7.0, `${t.id} heading contrast ${headRatio.toFixed(2)}`);
    assert.ok(bodyRatio >= 7.0, `${t.id} body contrast ${bodyRatio.toFixed(2)}`);
    assert.ok(badgeRatio >= 4.5, `${t.id} badge contrast ${badgeRatio.toFixed(2)}`);
    assert.ok(numBadgeRatio >= 4.5, `${t.id} numberBadge contrast ${numBadgeRatio.toFixed(2)}`);
    assert.ok(subRatio >= 7.0, `${t.id} subtitle contrast ${subRatio.toFixed(2)}`);
  }
});
