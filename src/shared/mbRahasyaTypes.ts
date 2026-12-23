export type MBEpic = 'mahabharata' | 'ramayana' | 'connection';

export type MBPillar =
  | 'hidden_fact'
  | 'untold_story'
  | 'mystery'
  | 'forgotten_character'
  | 'secret_event'
  | 'surprising_connection'
  | 'ancient_knowledge';

export type MBHookMood =
  | 'emotional'
  | 'enthusiastic'
  | 'strange'
  | 'question'
  | 'twist'
  | 'connection';

export type MBDurationSec = 45 | 60 | 90 | 120;

export type MBSourceType =
  | 'valmiki_ramayana'
  | 'vyasa_mahabharata'
  | 'puranic'
  | 'regional_folk';

export type MBShotType =
  | 'establishing_wide'
  | 'hero_portrait'
  | 'dramatic_closeup'
  | 'duo_confrontation'
  | 'action_midshot'
  | 'divine_reveal'
  | 'artifact_detail';

export type MBCameraMotion =
  | 'zoom_in_punch'
  | 'slow_push'
  | 'pull_out_reveal'
  | 'pan_left'
  | 'pan_right'
  | 'drift_up';

export type MBTransition = 'fade' | 'fadeblack' | 'dissolve' | 'wipeleft' | 'smoothleft';

export type MBCropPreset =
  | 'full'
  | 'closeup_top'
  | 'closeup_center'
  | 'closeup_left'
  | 'closeup_right'
  | 'detail_zoom'
  | 'pan_frame_left'
  | 'pan_frame_right';

export type MBMoodThemeId =
  | 'kurukshetra_ember'
  | 'dwarka_sapphire'
  | 'ayodhya_dawn'
  | 'dandaka_mist'
  | 'lanka_obsidian'
  | 'kailash_silver';

export type MBVoiceId =
  | 'maya2_tts'
  | 'gemini_narration_charon'
  | 'gemini_narration_fenrir'
  | 'gemini_narration_orus'
  | 'gemini_narration_kore'
  | 'gemini_narration_aoede'
  | 'gemini_narration_lite'
  | 'edge_neural_madhur'
  | 'edge_neural_swara'
  | 'google_tts'
  | 'mithi_v2_flash';

export type MBNarrationStyleId =
  | 'epic_mystery'
  | 'emotional_storyteller'
  | 'intense_thriller'
  | 'calm_scholar'
  | 'dramatic_trailer';

export interface MBNarrationStyleSpec {
  id: MBNarrationStyleId;
  label: string;
  shortHint: string;
  baseDirection: string;
}

export const MB_NARRATION_STYLES: MBNarrationStyleSpec[] = [
  {
    id: 'epic_mystery',
    label: 'Epic Mystery Narrator',
    shortHint: 'Deep suspense, reverent pauses, documentary gravity',
    baseDirection:
      'Deep, hushed ancient-Indian documentary storyteller in natural conversational Hindi/Hinglish. Rich chest warmth, measured cinematic pacing, subtle dramatic pauses before reveals, mysterious intrigue without sounding robotic.',
  },
  {
    id: 'emotional_storyteller',
    label: 'Emotional Storyteller',
    shortHint: 'Heartfelt warmth, tender breaths, soul-stirring tone',
    baseDirection:
      'Deeply empathetic human storyteller speaking Hindi/Hinglish with genuine emotion, gentle breath pauses, tender warmth on sacrifice and love moments, rising poignancy like a master radio narrator.',
  },
  {
    id: 'intense_thriller',
    label: 'Intense Thriller Host',
    shortHint: 'Gripping urgency, punchy hook energy, suspense drops',
    baseDirection:
      'Captivating viral shorts storyteller speaking Hindi/Hinglish with magnetic urgency, tight crisp phrasing, sharp tonal contrast between whispered tension and stunned disbelief.',
  },
  {
    id: 'calm_scholar',
    label: 'Ancient Scholar',
    shortHint: 'Wise serene cadence, temple-quiet authority',
    baseDirection:
      'Calm, authoritative Vedic historian narrating in Hindi/Hinglish with serene dignity, crystal-clear Sanskrit/epic name pronunciation, unhurried thoughtful cadence.',
  },
  {
    id: 'dramatic_trailer',
    label: 'Cinema Trailer Voice',
    shortHint: 'Booming mythic scale, goosebump crescendo',
    baseDirection:
      'Epic theatrical cinema trailer narrator delivering Hindi/Hinglish with commanding resonant baritone, deliberate silence beats, awe-inspiring gravitas.',
  },
];

export const MB_NARRATION_STYLE_MAP: Record<MBNarrationStyleId, MBNarrationStyleSpec> = Object.fromEntries(
  MB_NARRATION_STYLES.map((s) => [s.id, s])
) as Record<MBNarrationStyleId, MBNarrationStyleSpec>;

export interface MBVoiceCatalogItem {
  id: MBVoiceId;
  label: string;
  hint: string;
  engine: 'maya2_tts' | 'gemini_tts' | 'gemini_lite_tts' | 'edge_neural' | 'google_tts';
  geminiVoice?: 'Charon' | 'Fenrir' | 'Orus' | 'Kore' | 'Aoede' | 'Puck' | 'Zephyr';
  isHumanNarration: boolean;
}

export const MB_VOICE_CATALOG: MBVoiceCatalogItem[] = [
  {
    id: 'maya2_tts',
    label: 'Maya2 Hindi TTS API (Custom Endpoint)',
    hint: 'Natural Hindi narration via POST /tts on your configured Maya2 endpoint',
    engine: 'maya2_tts',
    isHumanNarration: true,
  },
  {
    id: 'gemini_narration_charon',
    label: 'Gemini Studio · Charon (Deep Narrator)',
    hint: 'Human-like Narration Mode · gemini-3.8-flash-tts · Requires GEMINI_API_KEY',
    engine: 'gemini_tts',
    geminiVoice: 'Charon',
    isHumanNarration: true,
  },
  {
    id: 'gemini_narration_fenrir',
    label: 'Gemini Studio · Fenrir (Intense Epic)',
    hint: 'Powerful mythic drama · gemini-3.8-flash-tts · Requires GEMINI_API_KEY',
    engine: 'gemini_tts',
    geminiVoice: 'Fenrir',
    isHumanNarration: true,
  },
  {
    id: 'gemini_narration_orus',
    label: 'Gemini Studio · Orus (Warm Storyteller)',
    hint: 'Measured documentary tone · gemini-3.8-flash-tts · Requires GEMINI_API_KEY',
    engine: 'gemini_tts',
    geminiVoice: 'Orus',
    isHumanNarration: true,
  },
  {
    id: 'gemini_narration_kore',
    label: 'Gemini Studio · Kore (Expressive Female)',
    hint: 'Crisp emotional narration · gemini-3.8-flash-tts · Requires GEMINI_API_KEY',
    engine: 'gemini_tts',
    geminiVoice: 'Kore',
    isHumanNarration: true,
  },
  {
    id: 'gemini_narration_aoede',
    label: 'Gemini Studio · Aoede (Soft Poetic Female)',
    hint: 'Soulful mythic voice · gemini-3.8-flash-tts · Requires GEMINI_API_KEY',
    engine: 'gemini_tts',
    geminiVoice: 'Aoede',
    isHumanNarration: true,
  },
  {
    id: 'gemini_narration_lite',
    label: 'Gemini Studio · Fast Lite TTS (Charon)',
    hint: 'Lower latency natural narration · gemini-3.8-flash-lite-tts',
    engine: 'gemini_lite_tts',
    geminiVoice: 'Charon',
    isHumanNarration: true,
  },
  {
    id: 'edge_neural_madhur',
    label: 'Madhur Neural Hindi (Deep Male · Free)',
    hint: 'No API key needed · hi-IN-MadhurNeural · 100% Free',
    engine: 'edge_neural',
    isHumanNarration: false,
  },
  {
    id: 'edge_neural_swara',
    label: 'Swara Neural Hindi (Female · Free)',
    hint: 'No API key needed · hi-IN-SwaraNeural · 100% Free',
    engine: 'edge_neural',
    isHumanNarration: false,
  },
  {
    id: 'google_tts',
    label: 'Google Hindi TTS (Backup · Free)',
    hint: 'Lightweight backup voice · Free',
    engine: 'google_tts',
    isHumanNarration: false,
  },
];

export const MB_VOICE_CATALOG_MAP: Record<string, MBVoiceCatalogItem> = Object.fromEntries(
  MB_VOICE_CATALOG.map((v) => [v.id, v])
);

export function isGeminiNarrationVoice(voiceId: MBVoiceId | string | undefined): boolean {
  return Boolean(voiceId && String(voiceId).startsWith('gemini_narration_'));
}

export function isMaya2Voice(voiceId: MBVoiceId | string | undefined): boolean {
  return voiceId === 'maya2_tts' || voiceId === 'mithi_v2_flash';
}

/**
 * Splits a scene caption into 1–3 punchy kinetic phrase beats for timed on-screen reveal.
 */
export function splitCaptionIntoBeats(text: string, maxWordsPerBeat = 5): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWordsPerBeat + 1) {
    return words.length > 0 ? [words.join(' ')] : [];
  }
  const beatCount = Math.min(3, Math.ceil(words.length / maxWordsPerBeat));
  const perBeat = Math.ceil(words.length / beatCount);
  const beats: string[] = [];
  for (let i = 0; i < words.length; i += perBeat) {
    const chunk = words.slice(i, i + perBeat).join(' ').trim();
    if (chunk) beats.push(chunk);
  }
  return beats.slice(0, 3);
}

export interface MBMoodTheme {
  id: MBMoodThemeId;
  label: string;
  description: string;
  epicFit: MBEpic[];
  primaryColor: string;
  accentColor: string;
  textColor: string;
  highlightColor: string;
  badgeBg: string;
  badgeText: string;
  overlayTopRgba: string;
  overlayBottomRgba: string;
  vignetteColor: string;
  particleColor: string;
  tintRgb: { r: number; g: number; b: number };
  tintAlpha: number;
}

export interface MBCharacterProfile {
  id: string;
  name: string;
  hindiName: string;
  epic: MBEpic;
  epithet: string;
  visualSignature: string;
  attire: string;
  signatureProps: string;
  palette: string[];
  aliases: string[];
  preferredBuiltinPrefixes: string[];
}

export interface MBHookOption {
  index: number;
  mood: MBHookMood;
  label: string;
  spokenLine: string;
  spokenDevanagari?: string;
  onScreenText: string;
  highlightWords: string[];
}

export interface MBSceneBeat {
  sceneIndex: number;
  label: string;
  role: 'hook' | 'setup' | 'mystery' | 'reveal' | 'twist' | 'cta';
  hookShift: boolean;
  durationSec: number;
  narrationLine: string;
  narrationDevanagari?: string;
  onScreenCaption: string;
  captionHighlightWords: string[];
  characters: string[];
  shotType: MBShotType;
  cameraMotion: MBCameraMotion;
  transition: MBTransition;
  moodTheme: MBMoodThemeId;
  cropPreset: MBCropPreset;
  imageAssetKey: string;
  imageAssetId?: number | null;
  imageTitle?: string;
  imagePrompt: string;
}

export interface MBScriptBlueprint {
  title: string;
  epic: MBEpic;
  pillar: MBPillar;
  sourceType: MBSourceType;
  sourceRef: string;
  language: 'hinglish';
  artStyle: 'cinematic_realistic_painting';
  durationSec: MBDurationSec;
  hookMood: MBHookMood;
  selectedHookIndex: number;
  themeId: MBMoodThemeId;
  characters: string[];
  hooks: MBHookOption[];
  ctaLoopLine: string;
  seoTitle: string;
  seoDescription: string;
  hashtags: string[];
  scenes: MBSceneBeat[];
  generator: 'gemini-helium' | 'curated_vault';
}

export interface MBVisualAssetRecord {
  id: number;
  assetKey: string;
  title: string;
  epic: MBEpic;
  characters: string[];
  moodTags: string[];
  shotType: MBShotType;
  source: 'builtin' | 'uploaded';
  mimeType: string;
  width: number;
  height: number;
  imageUrl: string;
  createdAt: string;
}

export interface MBStoryRecord {
  id: number;
  storyKey: string;
  epic: MBEpic;
  pillar: MBPillar;
  sourceType: MBSourceType;
  sourceRef: string;
  title: string;
  summary: string;
  characters: string[];
  defaultHookMood: MBHookMood;
  defaultTheme: MBMoodThemeId;
  script: MBScriptBlueprint;
  status: 'ready' | 'used';
  createdAt: string;
  updatedAt: string;
}

export interface MBScriptRecord {
  id: number;
  storyId: number | null;
  title: string;
  epic: MBEpic;
  pillar: MBPillar;
  hookMood: MBHookMood;
  selectedHookIndex: number;
  durationSec: MBDurationSec;
  themeId: MBMoodThemeId;
  voiceProvider: MBVoiceId;
  script: MBScriptBlueprint;
  renderJobId: string | null;
  videoAvailable: boolean;
  customVoiceAvailable?: boolean;
  customVoiceName?: string | null;
  status: 'draft' | 'rendered';
  createdAt: string;
  updatedAt: string;
}

export const MB_BRAND_DEFAULTS = {
  name: 'MB Rahasya',
  wordmark: 'MB RAHASYA',
  handle: '@mbrahasya',
  website: 'mbrahasya.com',
  tagline: 'Ramayana & Mahabharata ke Ansune Rahasya',
  ctaSubscribeLabel: 'FOLLOW',
  ctaSubscribeSub: 'Roz Naya Rahasya',
  hashtags: ['#MBRahasya', '#Mahabharata', '#Ramayana', '#HinduMythology', '#UntoldStories'],
} as const;

export const MB_EPIC_LABELS: Record<MBEpic, string> = {
  mahabharata: 'Mahabharata',
  ramayana: 'Ramayana',
  connection: 'Epic Connection',
};

export const MB_PILLAR_LABELS: Record<MBPillar, string> = {
  hidden_fact: 'Hidden Fact',
  untold_story: 'Untold Story',
  mystery: 'Mystery',
  forgotten_character: 'Forgotten Character',
  secret_event: 'Secret Event',
  surprising_connection: 'Surprising Connection',
  ancient_knowledge: 'Ancient Knowledge',
};

export const MB_HOOK_MOOD_META: Record<MBHookMood, { label: string; hint: string; example: string }> = {
  emotional: {
    label: 'Emotional',
    hint: 'Heart-touching pause, sacrifice, betrayal, or love',
    example: 'Ek maa ka woh chhupa hua faisla jisne poora yuddh badal diya...',
  },
  enthusiastic: {
    label: 'Enthusiastic',
    hint: 'High-energy revelation, goosebump battle moment',
    example: 'Arjun ne aisa baan chalaya tha jise dekh kar Devta bhi hil gaye!',
  },
  strange: {
    label: 'Strange',
    hint: 'Eerie, impossible, unexplained cosmic mystery',
    example: 'Ek kata hua sir... jisne 18 din tak pura Mahabharat dekha!',
  },
  question: {
    label: 'Question',
    hint: 'Open curiosity loop viewer cannot scroll past',
    example: 'Kya Krishna ne jaan-bujh kar Karna ka kavach pehle hi mangwa liya tha?',
  },
  twist: {
    label: 'Plot Twist',
    hint: 'Contradicts common TV knowledge with textual fact',
    example: 'Aapko lagta hai Ravana sirf ahankari tha? Asli sach sun kar dang reh jaoge!',
  },
  connection: {
    label: 'Epic Connection',
    hint: 'Links Ramayana and Mahabharata across yugas',
    example: 'Ramayana ke ek shraap ka badla... Mahabharata mein kaise poora hua?',
  },
};

export const MB_SOURCE_LABELS: Record<MBSourceType, string> = {
  valmiki_ramayana: 'Valmiki Ramayana',
  vyasa_mahabharata: 'Vyasa Mahabharata',
  puranic: 'Puranic Tradition',
  regional_folk: 'Regional Folklore',
};

export const MB_DURATION_TARGETS: Record<MBDurationSec, { wordsMin: number; wordsMax: number; scenes: number; label: string }> = {
  45: { wordsMin: 95, wordsMax: 120, scenes: 5, label: '45 sec Short' },
  60: { wordsMin: 130, wordsMax: 160, scenes: 6, label: '60 sec Reel' },
  90: { wordsMin: 195, wordsMax: 240, scenes: 8, label: '90 sec Deep Dive' },
  120: { wordsMin: 260, wordsMax: 320, scenes: 10, label: '2 min Epic Story' },
};

export const MB_MOOD_THEMES: Record<MBMoodThemeId, MBMoodTheme> = {
  kurukshetra_ember: {
    id: 'kurukshetra_ember',
    label: 'Kurukshetra Ember',
    description: 'Crimson dusk, molten bronze & gold battle energy',
    epicFit: ['mahabharata', 'connection'],
    primaryColor: '#1B0D0B',
    accentColor: '#F59E0B',
    textColor: '#FFF9F0',
    highlightColor: '#FCD34D',
    badgeBg: 'rgba(180, 83, 9, 0.82)',
    badgeText: '#FFF8E7',
    overlayTopRgba: 'rgba(18, 9, 7, 0.72)',
    overlayBottomRgba: 'rgba(15, 7, 6, 0.92)',
    vignetteColor: 'rgba(20, 6, 4, 0.65)',
    particleColor: '#FBBF24',
    tintRgb: { r: 190, g: 75, b: 25 },
    tintAlpha: 0.14,
  },
  dwarka_sapphire: {
    id: 'dwarka_sapphire',
    label: 'Dwarka Sapphire',
    description: 'Cosmic indigo, Krishna teal & sacred gold glow',
    epicFit: ['mahabharata', 'connection'],
    primaryColor: '#0A1328',
    accentColor: '#38BDF8',
    textColor: '#F4F9FF',
    highlightColor: '#FCD34D',
    badgeBg: 'rgba(14, 116, 144, 0.82)',
    badgeText: '#F0F9FF',
    overlayTopRgba: 'rgba(8, 16, 36, 0.72)',
    overlayBottomRgba: 'rgba(7, 12, 28, 0.92)',
    vignetteColor: 'rgba(5, 10, 26, 0.68)',
    particleColor: '#7DD3FC',
    tintRgb: { r: 30, g: 90, b: 170 },
    tintAlpha: 0.16,
  },
  ayodhya_dawn: {
    id: 'ayodhya_dawn',
    label: 'Ayodhya Dawn',
    description: 'Warm saffron sunrise, sandstone gold & ivory light',
    epicFit: ['ramayana'],
    primaryColor: '#22160A',
    accentColor: '#EA580C',
    textColor: '#FFFBEB',
    highlightColor: '#FBBF24',
    badgeBg: 'rgba(194, 65, 12, 0.82)',
    badgeText: '#FFFBEB',
    overlayTopRgba: 'rgba(30, 18, 9, 0.66)',
    overlayBottomRgba: 'rgba(22, 13, 6, 0.91)',
    vignetteColor: 'rgba(28, 14, 6, 0.58)',
    particleColor: '#FDE68A',
    tintRgb: { r: 215, g: 130, b: 45 },
    tintAlpha: 0.12,
  },
  dandaka_mist: {
    id: 'dandaka_mist',
    label: 'Dandaka Mist',
    description: 'Ancient emerald canopy, golden rays & forest mystery',
    epicFit: ['ramayana', 'connection'],
    primaryColor: '#0C1A15',
    accentColor: '#34D399',
    textColor: '#F2FFF9',
    highlightColor: '#FDE047',
    badgeBg: 'rgba(5, 122, 85, 0.82)',
    badgeText: '#ECFDF5',
    overlayTopRgba: 'rgba(9, 22, 17, 0.70)',
    overlayBottomRgba: 'rgba(7, 17, 13, 0.92)',
    vignetteColor: 'rgba(6, 16, 12, 0.64)',
    particleColor: '#A7F3D0',
    tintRgb: { r: 20, g: 110, b: 80 },
    tintAlpha: 0.15,
  },
  lanka_obsidian: {
    id: 'lanka_obsidian',
    label: 'Lanka Obsidian',
    description: 'Dark storm twilight, volcanic crimson & antique brass',
    epicFit: ['ramayana', 'mahabharata'],
    primaryColor: '#120C10',
    accentColor: '#EF4444',
    textColor: '#FFF5F5',
    highlightColor: '#FDBA74',
    badgeBg: 'rgba(153, 27, 27, 0.85)',
    badgeText: '#FEF2F2',
    overlayTopRgba: 'rgba(16, 10, 14, 0.76)',
    overlayBottomRgba: 'rgba(11, 7, 10, 0.94)',
    vignetteColor: 'rgba(12, 4, 8, 0.72)',
    particleColor: '#F87171',
    tintRgb: { r: 150, g: 35, b: 40 },
    tintAlpha: 0.15,
  },
  kailash_silver: {
    id: 'kailash_silver',
    label: 'Kailash Silver',
    description: 'Moonlit stone, Himalayan violet-indigo & celestial pearl',
    epicFit: ['connection', 'mahabharata', 'ramayana'],
    primaryColor: '#111120',
    accentColor: '#A78BFA',
    textColor: '#F8FAFC',
    highlightColor: '#E9D5FF',
    badgeBg: 'rgba(91, 33, 182, 0.80)',
    badgeText: '#F5F3FF',
    overlayTopRgba: 'rgba(14, 14, 28, 0.72)',
    overlayBottomRgba: 'rgba(10, 10, 22, 0.92)',
    vignetteColor: 'rgba(9, 8, 22, 0.66)',
    particleColor: '#DDD6FE',
    tintRgb: { r: 85, g: 70, b: 155 },
    tintAlpha: 0.15,
  },
};

export const MB_MOOD_THEME_LIST: MBMoodTheme[] = Object.values(MB_MOOD_THEMES);

export const MB_CROP_PRESETS: Record<MBCropPreset, { label: string; gravityX: number; gravityY: number; zoom: number }> = {
  full: { label: 'Full Epic Frame', gravityX: 0.5, gravityY: 0.45, zoom: 1.0 },
  closeup_top: { label: 'Close-Up Portrait', gravityX: 0.5, gravityY: 0.22, zoom: 1.2 },
  closeup_center: { label: 'Center Intense Shot', gravityX: 0.5, gravityY: 0.44, zoom: 1.18 },
  closeup_left: { label: 'Left Character Focus', gravityX: 0.28, gravityY: 0.34, zoom: 1.2 },
  closeup_right: { label: 'Right Character Focus', gravityX: 0.72, gravityY: 0.34, zoom: 1.2 },
  detail_zoom: { label: 'Weapon / Relic Detail', gravityX: 0.5, gravityY: 0.56, zoom: 1.26 },
  pan_frame_left: { label: 'Wide Left Shift', gravityX: 0.32, gravityY: 0.42, zoom: 1.12 },
  pan_frame_right: { label: 'Wide Right Shift', gravityX: 0.68, gravityY: 0.42, zoom: 1.12 },
};

export const MB_CHARACTER_BIBLE: MBCharacterProfile[] = [
  {
    id: 'krishna',
    name: 'Lord Krishna',
    hindiName: 'श्री कृष्ण',
    epic: 'mahabharata',
    epithet: 'Master Strategist & Charioteer of Kurukshetra',
    visualSignature: 'serene cosmic blue-skinned deity with luminous calm eyes, subtle knowing smile, warm divine aura',
    attire: 'royal pitambara golden silk dhoti, peacock feather gold mukut, pearl garlands, antique gold armlets',
    signatureProps: 'bamboo bansuri flute, glowing Sudarshan Chakra, golden chariot reins',
    palette: ['#0F2A56', '#E5A93C', '#1D9A8E', '#F8E3A3'],
    aliases: ['krishna', 'kanha', 'madhav', 'vasudev', 'govind', 'shri krishna', 'dwarkadhish', 'parthasarathi'],
    preferredBuiltinPrefixes: ['mb_krishna_arjun', 'mb_krishna_portrait'],
  },
  {
    id: 'arjun',
    name: 'Arjun',
    hindiName: 'अर्जुन',
    epic: 'mahabharata',
    epithet: 'Gandivadhari, Greatest Archer of Pandavas',
    visualSignature: 'determined noble warrior with intense eyes, sculpted heroic features, battle dust and golden rim light',
    attire: 'detailed bronze-and-gold Kshatriya chest armor, crimson-ochre silk shoulder drape, warrior crown',
    signatureProps: 'ornate Gandiva celestial bow, twin radiant quivers of arrows, war chariot',
    palette: ['#8B4513', '#D4A041', '#5B1E1A', '#F3D08A'],
    aliases: ['arjun', 'arjuna', 'partha', 'dhananjaya', 'gandivadhari', 'pandava'],
    preferredBuiltinPrefixes: ['mb_krishna_arjun', 'mb_arjun_warrior'],
  },
  {
    id: 'karna',
    name: 'Karna',
    hindiName: 'कर्ण',
    epic: 'mahabharata',
    epithet: 'Suryaputra, Unyielding Donor of Anga',
    visualSignature: 'stoic tragic warrior hero backlit by blazing dawn sun, proud compassionate expression',
    attire: 'inseparable divine golden Kavach armor fused to chest, radiant Kundal earrings, deep crimson cape',
    signatureProps: 'Vijaya bow, blazing solar halo, golden chariot wheels',
    palette: ['#9A3412', '#F59E0B', '#451A03', '#FDE68A'],
    aliases: ['karna', 'karn', 'suryaputra', 'angraj', 'radheya', 'vasusena', 'danveer'],
    preferredBuiltinPrefixes: ['mb_karna_surya'],
  },
  {
    id: 'ram',
    name: 'Lord Ram',
    hindiName: 'श्री राम',
    epic: 'ramayana',
    epithet: 'Maryada Purushottam, Prince of Ayodhya',
    visualSignature: 'noble serene warrior prince with lotus-calm gaze, radiant dusk-dawn forest light, quiet majesty',
    attire: 'royal saffron-bark exile garments over broad shoulders, matted prince topknot or gold crown',
    signatureProps: 'mighty Kodanda bow, quiver of celestial arrows, golden sun emblem',
    palette: ['#B45309', '#1E3A2F', '#FDE68A', '#7C2D12'],
    aliases: ['ram', 'rama', 'shri ram', 'raghunandan', 'ayodhya', 'kodanda', 'dasharathi'],
    preferredBuiltinPrefixes: ['mb_ram_ayodhya'],
  },
  {
    id: 'hanuman',
    name: 'Lord Hanuman',
    hindiName: 'श्री हनुमान',
    epic: 'ramayana',
    epithet: 'Chiranjeevi, Devotee of Infinite Strength',
    visualSignature: 'colossal radiant divine guardian hovering against volcanic twilight sky, fierce devotional gaze',
    attire: 'vermilion-saffron dhoti, gleaming gold crown, heavy golden bangles and sacred thread',
    signatureProps: 'massive ornate golden gada mace, glowing sanjeevani peak or Lanka sea backdrop',
    palette: ['#C2410C', '#F59E0B', '#27130C', '#FED7AA'],
    aliases: ['hanuman', 'bajrangbali', 'pavanputra', 'maruti', 'anjaneya', 'sankatmochan', 'chiranjeevi'],
    preferredBuiltinPrefixes: ['mb_hanuman_epic', 'deity_hanuman_ji'],
  },
  {
    id: 'barbarika',
    name: 'Barbarika',
    hindiName: 'बर्बरीक',
    epic: 'mahabharata',
    epithet: 'Khatu Shyam, Master of Three Arrows',
    visualSignature: 'mysterious youthful warrior bathed in moonlit blue mist with unwavering noble eyes',
    attire: 'royal silver-trimmed dark warrior armor, red sacred tilak, flowing indigo cloak',
    signatureProps: 'three glowing divine arrows, sacred bow, hilltop battlefield vista',
    palette: ['#1E293B', '#A78BFA', '#F59E0B', '#E2E8F0'],
    aliases: ['barbarika', 'barbarik', 'khatu shyam', 'teen baan', 'ghatotkacha son'],
    preferredBuiltinPrefixes: ['mb_krishna_portrait', 'mb_arjun_warrior'],
  },
  {
    id: 'bhishma',
    name: 'Bhishma Pitamah',
    hindiName: 'भीष्म पितामह',
    epic: 'mahabharata',
    epithet: 'Guardian of Hastinapur, Master of Ichha Mrityu',
    visualSignature: 'towering elder warrior with flowing silver beard, sorrowful wise gaze, majestic white aura',
    attire: 'ivory-white royal silk robes layered beneath tarnished silver-gold armor',
    signatureProps: 'silver great bow, Hastinapur banners, bed of arrows twilight silhouette',
    palette: ['#334155', '#E2E8F0', '#C6A45B', '#0F172A'],
    aliases: ['bhishma', 'pitamah', 'devavrata', 'gangaputra'],
    preferredBuiltinPrefixes: ['mb_krishna_arjun', 'mb_karna_surya'],
  },
  {
    id: 'ashwatthama',
    name: 'Ashwatthama',
    hindiName: 'अश्वत्थामा',
    epic: 'mahabharata',
    epithet: 'The Cursed Immortal of Kurukshetra',
    visualSignature: 'haunting intense warrior with glowing gem scar on forehead, stormy ember night lighting',
    attire: 'dark scarred iron-bronze war armor, tattered crimson mantle',
    signatureProps: 'Narayanastra firestorm, forehead divine mani gem, ash-covered battlefield',
    palette: ['#291313', '#DC2626', '#F59E0B', '#78716C'],
    aliases: ['ashwatthama', 'drona son', 'chiranjeevi curse'],
    preferredBuiltinPrefixes: ['mb_arjun_warrior', 'mb_karna_surya'],
  },
  {
    id: 'draupadi',
    name: 'Draupadi',
    hindiName: 'द्रौपदी',
    epic: 'mahabharata',
    epithet: 'Yajnaseni, Born of Sacred Fire',
    visualSignature: 'fierce regal queen emerging from golden ember glow, resolute eyes, unbound flowing dark hair',
    attire: 'rich crimson and antique gold silk saree, royal temple jewelry',
    signatureProps: 'sacred fire altar, royal palace pillar shadows',
    palette: ['#7F1D1D', '#F59E0B', '#1F1111', '#FECACA'],
    aliases: ['draupadi', 'panchali', 'yajnaseni', 'krishnai'],
    preferredBuiltinPrefixes: ['mb_krishna_portrait', 'deity_shera_wali_mata'],
  },
  {
    id: 'abhimanyu',
    name: 'Abhimanyu',
    hindiName: 'अभिमन्यु',
    epic: 'mahabharata',
    epithet: 'Hero of the Chakravyuha',
    visualSignature: 'young fearless warrior encircled by swirling dusty golden spear formations',
    attire: 'burnished bronze youth armor, saffron scarf flying in battle wind',
    signatureProps: 'chariot wheel shield, concentric Chakravyuha dust vortex',
    palette: ['#78350F', '#D97706', '#29170D', '#FDE68A'],
    aliases: ['abhimanyu', 'chakravyuha', 'saubhadra'],
    preferredBuiltinPrefixes: ['mb_arjun_warrior', 'mb_krishna_arjun'],
  },
  {
    id: 'duryodhana',
    name: 'Duryodhana',
    hindiName: 'दुर्योधन',
    epic: 'mahabharata',
    epithet: 'Crown Prince of Hastinapur',
    visualSignature: 'commanding stern royal warrior in heavy gold shadow lighting, intense ambition',
    attire: 'obsidian-and-gold armored tunic, crimson cloak, heavy imperial crown',
    signatureProps: 'giant iron-gold mace gada, imperial throne hall',
    palette: ['#1F1212', '#B45309', '#991B1B', '#E5D3B3'],
    aliases: ['duryodhana', 'duryodhan', 'suyodhana', 'kaurava'],
    preferredBuiltinPrefixes: ['mb_karna_surya', 'mb_krishna_arjun'],
  },
  {
    id: 'surya',
    name: 'Surya Dev',
    hindiName: 'सूर्य देव',
    epic: 'mahabharata',
    epithet: 'Lord of Dawn & Father of Karna',
    visualSignature: 'blazing golden solar deity emerging through radiant dawn clouds',
    attire: 'liquid-gold armor, solar halo crown, blazing rays',
    signatureProps: 'celestial golden aura, kavach kundal glow',
    palette: ['#7C2D12', '#F59E0B', '#FEF08A', '#B45309'],
    aliases: ['surya', 'surya dev', 'sun god'],
    preferredBuiltinPrefixes: ['mb_karna_surya'],
  },
  {
    id: 'indra',
    name: 'Indra Dev',
    hindiName: 'इंद्र देव',
    epic: 'mahabharata',
    epithet: 'King of Devas, Wielder of Vajra',
    visualSignature: 'storm-lit celestial king appearing in dramatic lightning dusk light',
    attire: 'regal antique gold and thunder-blue robes, jeweled crown',
    signatureProps: 'crackling Vajra thunderbolt, Brahmin disguise cloak',
    palette: ['#1E3A8A', '#FACC15', '#0F172A', '#BAE6FD'],
    aliases: ['indra', 'devraj', 'vajra'],
    preferredBuiltinPrefixes: ['mb_karna_surya', 'mb_arjun_warrior'],
  },
  {
    id: 'sita',
    name: 'Mata Sita',
    hindiName: 'माता सीता',
    epic: 'ramayana',
    epithet: 'Janaki, Daughter of the Earth',
    visualSignature: 'luminous serene princess framed by golden morning mist and sacred lotus glow',
    attire: 'simple radiant saffron-ivory silk saree, minimal gold ornaments',
    signatureProps: 'golden lotus, ashoka grove dawn rays',
    palette: ['#9A3412', '#FDE68A', '#14532D', '#FFFBEB'],
    aliases: ['sita', 'janaki', 'vaidehi', 'maithili'],
    preferredBuiltinPrefixes: ['mb_ram_ayodhya', 'deity_laxmi_mata'],
  },
  {
    id: 'lakshman',
    name: 'Lakshman',
    hindiName: 'लक्ष्मण',
    epic: 'ramayana',
    epithet: 'Sleepless Guardian of the Exile',
    visualSignature: 'vigilant sharp-eyed warrior prince standing watch beside firelight in deep forest night',
    attire: 'ochre forest warrior garments, gold wristguards, coiled quiver',
    signatureProps: 'drawn bow, glowing golden Lakshman Rekha arc',
    palette: ['#78350F', '#064E3B', '#F59E0B', '#D6D3D1'],
    aliases: ['lakshman', 'lakshmana', 'saumitra', 'sheshnag'],
    preferredBuiltinPrefixes: ['mb_ram_ayodhya'],
  },
  {
    id: 'urmila',
    name: 'Urmila',
    hindiName: 'उर्मिला',
    epic: 'ramayana',
    epithet: 'The Forgotten 14-Year Sleeper of Ayodhya',
    visualSignature: 'quiet luminous princess resting in candlelit sandstone palace chamber, serene sacrifice',
    attire: 'muted ivory-gold royal saree, delicate pearl veil',
    signatureProps: 'single flickering brass diya lamp, silent palace archway',
    palette: ['#3B2616', '#FCD34D', '#F5E6CC', '#7C2D12'],
    aliases: ['urmila', 'lakshman wife', 'nidra devi'],
    preferredBuiltinPrefixes: ['mb_ram_ayodhya', 'deity_laxmi_mata'],
  },
  {
    id: 'ravana',
    name: 'Ravana',
    hindiName: 'रावण',
    epic: 'ramayana',
    epithet: 'Dashanan, Scholar-King of Golden Lanka',
    visualSignature: 'monumental dark-gold scholar-warrior monarch standing over volcanic Lanka skyline',
    attire: 'heavy obsidian-gold royal armor, rudraksha malas, glowing imperial crown',
    signatureProps: 'Chandrahas crescent sword, golden Lanka fortress, ancient veena',
    palette: ['#180A0C', '#B91C1C', '#D97706', '#FDE68A'],
    aliases: ['ravana', 'ravan', 'dashanan', 'lankesh', 'lankapati'],
    preferredBuiltinPrefixes: ['mb_hanuman_epic', 'mb_ram_ayodhya'],
  },
  {
    id: 'vibhishan',
    name: 'Vibhishan',
    hindiName: 'विभीषण',
    epic: 'ramayana',
    epithet: 'Dharma-Bound Prince of Lanka',
    visualSignature: 'contemplative noble prince lit by single diya amidst stormy golden palace pillars',
    attire: 'deep saffron-indigo royal attire, gold waist sash, rudraksha necklace',
    signatureProps: 'sacred scroll, Lanka cliff horizon',
    palette: ['#1E293B', '#D97706', '#0F766E', '#F8FAFC'],
    aliases: ['vibhishan', 'vibhishana'],
    preferredBuiltinPrefixes: ['mb_hanuman_epic', 'mb_ram_ayodhya'],
  },
];

export const MB_CHARACTER_MAP: Record<string, MBCharacterProfile> = Object.fromEntries(
  MB_CHARACTER_BIBLE.map((c) => [c.id, c])
);

export function normalizeCharacterId(raw: string): string | null {
  const token = raw.trim().toLowerCase();
  if (!token) return null;
  if (MB_CHARACTER_MAP[token]) return token;
  for (const profile of MB_CHARACTER_BIBLE) {
    if (profile.name.toLowerCase() === token || profile.hindiName === raw.trim()) return profile.id;
    if (profile.aliases.some((alias) => token === alias || token.includes(alias))) {
      return profile.id;
    }
  }
  return null;
}

export function extractCharactersFromText(text: string): string[] {
  const lower = text.toLowerCase();
  const found: string[] = [];
  for (const profile of MB_CHARACTER_BIBLE) {
    const matched =
      lower.includes(profile.id) ||
      lower.includes(profile.name.toLowerCase()) ||
      profile.aliases.some((a) => new RegExp(`\\b${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower));
    if (matched && !found.includes(profile.id)) {
      found.push(profile.id);
    }
  }
  return found;
}

export function buildCharacterStyleLock(characterIds: string[]): string {
  const resolved = characterIds
    .map((id) => MB_CHARACTER_MAP[id])
    .filter((x): x is MBCharacterProfile => Boolean(x));
  if (resolved.length === 0) {
    return 'Style: cinematic realistic oil painting, dramatic museum chiaroscuro lighting, rich brushwork, 9:16 vertical frame, no text, no watermarks.';
  }
  const charDesc = resolved
    .map((c) => `${c.name} (${c.visualSignature}; attire: ${c.attire}; props: ${c.signatureProps})`)
    .join(' | ');
  return `Characters: ${charDesc}. Style: cinematic realistic oil painting, epic Indian mythology cinema frame, dramatic golden-hour or moonlight rim lighting, atmospheric mist/embers, 9:16 vertical composition with dark lower third for subtitles, zero text/watermarks.`;
}

const SHOT_CROP_ROTATION: Record<MBShotType, MBCropPreset[]> = {
  establishing_wide: ['full', 'pan_frame_left', 'pan_frame_right'],
  hero_portrait: ['closeup_top', 'full', 'closeup_center'],
  dramatic_closeup: ['closeup_top', 'closeup_center', 'detail_zoom'],
  duo_confrontation: ['full', 'closeup_left', 'closeup_right'],
  action_midshot: ['closeup_center', 'pan_frame_right', 'pan_frame_left'],
  divine_reveal: ['full', 'closeup_top', 'closeup_center'],
  artifact_detail: ['detail_zoom', 'closeup_center', 'closeup_right'],
};

const ALL_CROPS: MBCropPreset[] = [
  'full',
  'closeup_top',
  'closeup_left',
  'closeup_center',
  'closeup_right',
  'detail_zoom',
  'pan_frame_left',
  'pan_frame_right',
];

export interface VisualMatchInput {
  characters: string[];
  epic: MBEpic;
  moodTheme: MBMoodThemeId;
  shotType: MBShotType;
  sceneIndex: number;
  previousAssetKey?: string;
  previousCropPreset?: MBCropPreset;
}

export interface VisualMatchResult {
  asset: MBVisualAssetRecord;
  cropPreset: MBCropPreset;
  score: number;
}

/**
 * Strictly character-matched visual selector:
 * - A Krishna & Arjun script prioritizes ONLY Krishna/Arjun paintings and never leaks unrelated heroes like Hanuman or Karna.
 * - Rotates asset + crop preset so consecutive beats always look visibly distinct.
 */
export function matchAssetForScene(
  input: VisualMatchInput,
  assets: MBVisualAssetRecord[]
): VisualMatchResult | null {
  if (assets.length === 0) return null;

  const targetChars = Array.from(
    new Set(
      input.characters
        .map((c) => normalizeCharacterId(c) || c.trim().toLowerCase())
        .filter(Boolean)
    )
  );

  // Score every asset against the scene characters, epic, shot type, and mood
  const scored = assets.map((asset) => {
    const assetChars = asset.characters.map((c) => c.toLowerCase());
    let charHits = 0;
    for (const tc of targetChars) {
      if (assetChars.includes(tc)) charHits += 1;
    }

    let score = 0;
    if (targetChars.length > 0) {
      if (charHits > 0) {
        // Strong reward for exact character match
        score += charHits * 100;
        // Extra bonus if duo frame covers multiple requested characters
        if (charHits >= 2) score += 80;
        // Slight penalty for extra unrelated characters (keeps solo shots pure)
        const extra = assetChars.filter((ac) => !targetChars.includes(ac)).length;
        score -= extra * 10;
      } else {
        // Heavily penalize mismatched characters so Krishna/Arjun never leaks Hanuman/Karna
        score -= 100;
      }
    }

    if (asset.epic === input.epic || asset.epic === 'connection') {
      score += 20;
    } else if (input.epic !== 'connection') {
      score -= 25;
    }

    if (asset.shotType === input.shotType) score += 18;
    if (asset.moodTags.includes(input.moodTheme)) score += 12;
    if (asset.source === 'uploaded') score += 8; // Prefer user's custom uploaded paintings when tagged right

    // Slight variety nudge so consecutive scenes shift between matching images
    if (input.previousAssetKey && asset.assetKey === input.previousAssetKey) {
      score -= 32;
    }

    return { asset, score, charHits };
  });

  // Sort by score descending, then rotate ties deterministically by sceneIndex
  const bestScore = Math.max(...scored.map((s) => s.score));
  const bestPool = scored
    .filter((s) => s.score >= bestScore - 35 && (s.charHits > 0 || bestScore < 0))
    .sort((a, b) => b.score - a.score || a.asset.assetKey.localeCompare(b.asset.assetKey));

  const pool = bestPool.length > 0 ? bestPool : [...scored].sort((a, b) => b.score - a.score);
  const chosenEntry = pool[input.sceneIndex % Math.min(pool.length, 3)] || pool[0];

  // Choose a visually distinct crop preset from the previous scene
  const preferredCrops = SHOT_CROP_ROTATION[input.shotType] || ALL_CROPS;
  let cropPreset: MBCropPreset = preferredCrops[input.sceneIndex % preferredCrops.length] || 'full';

  if (
    input.previousAssetKey === chosenEntry.asset.assetKey &&
    input.previousCropPreset === cropPreset
  ) {
    const nextAlt =
      preferredCrops.find((c) => c !== input.previousCropPreset) ||
      ALL_CROPS.find((c) => c !== input.previousCropPreset) ||
      'closeup_top';
    cropPreset = nextAlt;
  }

  return {
    asset: chosenEntry.asset,
    cropPreset,
    score: chosenEntry.score,
  };
}

export function applyVisualMatchingToScenes(
  scenes: MBSceneBeat[],
  epic: MBEpic,
  assets: MBVisualAssetRecord[]
): MBSceneBeat[] {
  let prevAssetKey: string | undefined;
  let prevCrop: MBCropPreset | undefined;

  return scenes.map((scene, idx) => {
    const match = matchAssetForScene(
      {
        characters: scene.characters,
        epic,
        moodTheme: scene.moodTheme,
        shotType: scene.shotType,
        sceneIndex: idx,
        previousAssetKey: prevAssetKey,
        previousCropPreset: prevCrop,
      },
      assets
    );

    if (!match) return scene;
    prevAssetKey = match.asset.assetKey;
    prevCrop = match.cropPreset;

    return {
      ...scene,
      imageAssetKey: match.asset.assetKey,
      imageAssetId: match.asset.id,
      imageTitle: match.asset.title,
      cropPreset: match.cropPreset,
    };
  });
}

export function pickThemeForEpicAndMood(epic: MBEpic, mood: MBHookMood): MBMoodThemeId {
  if (epic === 'ramayana') {
    if (mood === 'strange' || mood === 'twist') return 'lanka_obsidian';
    if (mood === 'connection') return 'dandaka_mist';
    return 'ayodhya_dawn';
  }
  if (epic === 'connection') {
    return 'kailash_silver';
  }
  if (mood === 'question' || mood === 'strange') return 'dwarka_sapphire';
  return 'kurukshetra_ember';
}

export function buildSceneImagePrompt(
  scene: Pick<MBSceneBeat, 'imagePrompt' | 'narrationLine' | 'onScreenCaption' | 'characters' | 'shotType' | 'moodTheme'>,
  epic: MBEpic
): string {
  const base = (scene.imagePrompt || scene.onScreenCaption || scene.narrationLine || '').trim();
  const styleLock = buildCharacterStyleLock(scene.characters || []);
  const shotHint: Record<MBShotType, string> = {
    establishing_wide: 'wide epic establishing shot, sweeping dramatic sky, atmospheric depth',
    hero_portrait: 'heroic waist-up vertical portrait, regal posture, dramatic rim lighting',
    dramatic_closeup: 'intense emotional close-up, glowing catchlights in eyes, chiaroscuro shadow',
    duo_confrontation: 'dramatic two-character composition facing tension across golden light',
    action_midshot: 'dynamic cinematic mid-shot, glowing dust and drifting battle embers, motion energy',
    divine_reveal: 'awe-inspiring divine reveal, volumetric golden god-rays piercing dark clouds',
    artifact_detail: 'macro museum-grade detail shot of sacred ancient bronze/gold weapon or relic',
  };
  const themeLabel = MB_MOOD_THEMES[scene.moodTheme]?.label || 'Kurukshetra Ember';
  const epicWorld =
    epic === 'ramayana'
      ? 'ancient Treta Yug Ramayana world'
      : epic === 'connection'
        ? 'timeless bridge connecting Treta Yug Ramayana and Dwapar Yug Mahabharata'
        : 'ancient Dwapar Yug Mahabharata world';

  const parts = [
    base,
    shotHint[scene.shotType] || shotHint.hero_portrait,
    `Setting: ${epicWorld}, color mood ${themeLabel}`,
    styleLock && !base.toLowerCase().includes('oil painting') ? styleLock : '',
    'Vertical 9:16 composition (1080x1920), ultra-detailed painterly realism, museum chiaroscuro lighting, rich dark uncluttered lower third for subtitle legibility, no text, no watermark, no logos.',
  ].filter(Boolean);

  return parts.join('. ');
}

export function buildCandidateVideoFileNames(jobId: string, storedPath?: string | null): string[] {
  const safeJob = /^[a-zA-Z0-9._-]+$/.test(jobId) ? `${jobId}.mp4` : null;
  const names: string[] = [];
  if (storedPath) {
    const base = storedPath.split(/[\\/]/).pop()?.trim();
    if (base && base.toLowerCase().endsWith('.mp4') && /^[a-zA-Z0-9._-]+$/.test(base)) {
      names.push(base);
    }
  }
  if (safeJob && !names.includes(safeJob)) {
    names.push(safeJob);
  }
  return names;
}

export function hasRenderableVideo(
  script: Pick<MBScriptRecord, 'renderJobId' | 'videoAvailable'> | null | undefined
): boolean {
  return Boolean(script?.renderJobId && script?.videoAvailable);
}

export function defaultStudioRightTab(
  script: Pick<MBScriptRecord, 'renderJobId' | 'videoAvailable'> | null | undefined
): 'video' | 'storyboard' {
  return hasRenderableVideo(script) ? 'video' : 'storyboard';
}

