import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import {
  MB_CHARACTER_BIBLE,
  MB_DURATION_TARGETS,
  MB_MOOD_THEME_LIST,
  applyVisualMatchingToScenes,
  buildCandidateVideoFileNames,
  defaultStudioRightTab,
  extractCharactersFromText,
  hasRenderableVideo,
  matchAssetForScene,
  type MBSceneBeat,
  type MBVisualAssetRecord,
} from './mbRahasyaTypes';
import { CURATED_MB_STORIES } from '../server/services/mb_story_seed';

const MOCK_ASSETS: MBVisualAssetRecord[] = [
  {
    id: 1,
    assetKey: 'mb_builtin_krishna_arjun',
    title: 'Krishna & Arjun Chariot',
    epic: 'mahabharata',
    characters: ['krishna', 'arjun'],
    moodTags: ['kurukshetra_ember', 'dwarka_sapphire'],
    shotType: 'duo_confrontation',
    source: 'builtin',
    mimeType: 'image/jpeg',
    width: 1080,
    height: 1920,
    imageUrl: '/api/v1/mb/assets/1/image',
    createdAt: '',
  },
  {
    id: 2,
    assetKey: 'mb_builtin_krishna_portrait',
    title: 'Lord Krishna Portrait',
    epic: 'mahabharata',
    characters: ['krishna'],
    moodTags: ['dwarka_sapphire'],
    shotType: 'hero_portrait',
    source: 'builtin',
    mimeType: 'image/jpeg',
    width: 1080,
    height: 1920,
    imageUrl: '/api/v1/mb/assets/2/image',
    createdAt: '',
  },
  {
    id: 3,
    assetKey: 'mb_builtin_arjun_warrior',
    title: 'Arjun Gandiva',
    epic: 'mahabharata',
    characters: ['arjun'],
    moodTags: ['kurukshetra_ember'],
    shotType: 'action_midshot',
    source: 'builtin',
    mimeType: 'image/jpeg',
    width: 1080,
    height: 1920,
    imageUrl: '/api/v1/mb/assets/3/image',
    createdAt: '',
  },
  {
    id: 4,
    assetKey: 'mb_builtin_karna_surya',
    title: 'Karna Suryaputra',
    epic: 'mahabharata',
    characters: ['karna', 'surya'],
    moodTags: ['kurukshetra_ember'],
    shotType: 'hero_portrait',
    source: 'builtin',
    mimeType: 'image/jpeg',
    width: 1080,
    height: 1920,
    imageUrl: '/api/v1/mb/assets/4/image',
    createdAt: '',
  },
  {
    id: 5,
    assetKey: 'mb_builtin_hanuman_epic',
    title: 'Hanuman Lanka',
    epic: 'ramayana',
    characters: ['hanuman'],
    moodTags: ['lanka_obsidian'],
    shotType: 'divine_reveal',
    source: 'builtin',
    mimeType: 'image/jpeg',
    width: 1080,
    height: 1920,
    imageUrl: '/api/v1/mb/assets/5/image',
    createdAt: '',
  },
  {
    id: 6,
    assetKey: 'mb_builtin_ram_ayodhya',
    title: 'Lord Ram Dandaka',
    epic: 'ramayana',
    characters: ['ram'],
    moodTags: ['ayodhya_dawn'],
    shotType: 'establishing_wide',
    source: 'builtin',
    mimeType: 'image/jpeg',
    width: 1080,
    height: 1920,
    imageUrl: '/api/v1/mb/assets/6/image',
    createdAt: '',
  },
];

test('all 6 built-in MB Rahasya cinematic paintings exist on disk', () => {
  const imgDir = path.resolve(process.cwd(), 'src/assets/images');
  const files = fs.readdirSync(imgDir);
  const prefixes = [
    'mb_krishna_arjun_',
    'mb_krishna_portrait_',
    'mb_arjun_warrior_',
    'mb_karna_surya_',
    'mb_hanuman_epic_',
    'mb_ram_ayodhya_',
  ];
  for (const prefix of prefixes) {
    assert.ok(
      files.some((f) => f.startsWith(prefix) && f.endsWith('.jpg')),
      `Missing built-in painting for prefix: ${prefix}`
    );
  }
});

test('Krishna & Arjun scenes never leak unrelated characters like Hanuman, Karna, or Ram', () => {
  const matchDuo = matchAssetForScene(
    {
      characters: ['krishna', 'arjun'],
      epic: 'mahabharata',
      moodTheme: 'kurukshetra_ember',
      shotType: 'duo_confrontation',
      sceneIndex: 0,
    },
    MOCK_ASSETS
  );
  assert.ok(matchDuo);
  assert.equal(matchDuo.asset.assetKey, 'mb_builtin_krishna_arjun');

  const matchKrishna = matchAssetForScene(
    {
      characters: ['krishna'],
      epic: 'mahabharata',
      moodTheme: 'dwarka_sapphire',
      shotType: 'hero_portrait',
      sceneIndex: 1,
      previousAssetKey: matchDuo.asset.assetKey,
    },
    MOCK_ASSETS
  );
  assert.ok(matchKrishna);
  assert.equal(matchKrishna.asset.assetKey, 'mb_builtin_krishna_portrait');

  const matchArjun = matchAssetForScene(
    {
      characters: ['arjun'],
      epic: 'mahabharata',
      moodTheme: 'kurukshetra_ember',
      shotType: 'action_midshot',
      sceneIndex: 2,
      previousAssetKey: matchKrishna.asset.assetKey,
    },
    MOCK_ASSETS
  );
  assert.ok(matchArjun);
  assert.equal(matchArjun.asset.assetKey, 'mb_builtin_arjun_warrior');
});

test('consecutive scenes using the same character always shift image or crop preset', () => {
  const scenes: MBSceneBeat[] = [0, 1, 2, 3].map((idx) => ({
    sceneIndex: idx,
    label: `Beat ${idx + 1}`,
    role: idx === 0 ? 'hook' : 'setup',
    hookShift: idx % 2 === 0,
    durationSec: 8,
    narrationLine: 'Karna ne kavach kyun daan kiya?',
    onScreenCaption: 'Karna ka balidaan',
    captionHighlightWords: ['Karna'],
    characters: ['karna'],
    shotType: 'hero_portrait',
    cameraMotion: 'slow_push',
    transition: 'fade',
    moodTheme: 'kurukshetra_ember',
    cropPreset: 'full',
    imageAssetKey: '',
    imagePrompt: '',
  }));

  const matched = applyVisualMatchingToScenes(scenes, 'mahabharata', MOCK_ASSETS);
  for (let i = 1; i < matched.length; i++) {
    const prev = matched[i - 1];
    const curr = matched[i];
    assert.ok(
      prev.imageAssetKey !== curr.imageAssetKey || prev.cropPreset !== curr.cropPreset,
      `Scene ${i} did not shift asset or cropPreset from previous scene`
    );
  }
});

test('character extraction identifies mythology heroes accurately', () => {
  const found = extractCharactersFromText('Jab Lord Krishna ne Arjun ko Barbarika aur Hanuman ka rahasya bataya');
  assert.ok(found.includes('krishna'));
  assert.ok(found.includes('arjun'));
  assert.ok(found.includes('barbarika'));
  assert.ok(found.includes('hanuman'));
  assert.ok(!found.includes('ravana'));
});

test('curated story vault seeds are rich, unique, and valid', () => {
  assert.ok(CURATED_MB_STORIES.length >= 10, 'Expected at least 10 curated stories');
  const keys = new Set(CURATED_MB_STORIES.map((s) => s.storyKey));
  assert.equal(keys.size, CURATED_MB_STORIES.length, 'Duplicate story keys detected');

  for (const s of CURATED_MB_STORIES) {
    assert.ok(s.hooks.length >= 3, `${s.storyKey} should have at least 3 hook options`);
    assert.ok(s.scenes.length >= 4, `${s.storyKey} should have at least 4 scenes`);
    assert.ok(s.characters.length >= 1, `${s.storyKey} should have at least 1 tagged character`);
    for (const sc of s.scenes) {
      assert.ok(sc.narrationLine.trim().length > 10, `${s.storyKey} has empty narration`);
    }
  }
});

test('character bible, mood themes, and duration targets are complete', () => {
  assert.ok(MB_CHARACTER_BIBLE.length >= 15);
  assert.equal(MB_MOOD_THEME_LIST.length, 6);
  for (const d of [45, 60, 90, 120] as const) {
    assert.ok(MB_DURATION_TARGETS[d].scenes >= 5);
    assert.ok(MB_DURATION_TARGETS[d].wordsMax > MB_DURATION_TARGETS[d].wordsMin);
  }
});

test('video candidate filename resolution rejects unsafe paths and prioritizes stored mp4', () => {
  assert.deepEqual(
    buildCandidateVideoFileNames('mb_vid_123', '/app/applet/storage/generated/mb_vid_123.mp4'),
    ['mb_vid_123.mp4']
  );
  assert.deepEqual(
    buildCandidateVideoFileNames('mb_vid_123', '/old/root/custom_name.mp4'),
    ['custom_name.mp4', 'mb_vid_123.mp4']
  );
  assert.deepEqual(
    buildCandidateVideoFileNames('../escape', '/etc/passwd'),
    []
  );
});

test('studio right tab defaults to video player whenever rendered MP4 is available', () => {
  assert.equal(hasRenderableVideo({ renderJobId: 'mb_vid_1', videoAvailable: true }), true);
  assert.equal(hasRenderableVideo({ renderJobId: 'mb_vid_1', videoAvailable: false }), false);
  assert.equal(hasRenderableVideo(null), false);
  assert.equal(defaultStudioRightTab({ renderJobId: 'mb_vid_1', videoAvailable: true }), 'video');
  assert.equal(defaultStudioRightTab({ renderJobId: 'mb_vid_1', videoAvailable: false }), 'storyboard');
  assert.equal(defaultStudioRightTab(null), 'storyboard');
});

