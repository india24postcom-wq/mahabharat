import { GoogleGenAI } from '@google/genai';
import {
  MB_CHARACTER_BIBLE,
  MB_DURATION_TARGETS,
  MB_HOOK_MOOD_META,
  MB_PILLAR_LABELS,
  buildCharacterStyleLock,
  extractCharactersFromText,
  normalizeCharacterId,
  pickThemeForEpicAndMood,
  type MBCameraMotion,
  type MBDurationSec,
  type MBEpic,
  type MBHookMood,
  type MBMoodThemeId,
  type MBPillar,
  type MBSceneBeat,
  type MBScriptBlueprint,
  type MBShotType,
  type MBSourceType,
  type MBTransition,
} from '../../shared/mbRahasyaTypes';

const FREE_GEMINI_MODEL = 'gemini-helium';

export interface GenerateMbScriptRequest {
  topic: string;
  epic: MBEpic;
  pillar: MBPillar;
  hookMood: MBHookMood;
  durationSec: MBDurationSec;
  themeId?: MBMoodThemeId;
  characters?: string[];
  sourceHint?: string;
}

const VALID_SHOT_TYPES: MBShotType[] = [
  'establishing_wide',
  'hero_portrait',
  'dramatic_closeup',
  'duo_confrontation',
  'action_midshot',
  'divine_reveal',
  'artifact_detail',
];

const VALID_MOTIONS: MBCameraMotion[] = [
  'zoom_in_punch',
  'slow_push',
  'pull_out_reveal',
  'pan_left',
  'pan_right',
  'drift_up',
];

const VALID_TRANSITIONS: MBTransition[] = [
  'fade',
  'fadeblack',
  'dissolve',
  'wipeleft',
  'smoothleft',
];

const VALID_ROLES: MBSceneBeat['role'][] = ['hook', 'setup', 'mystery', 'reveal', 'twist', 'cta'];

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Add it in environment secrets or load any story from the curated Story Vault for instant 100% free rendering.'
    );
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildSystemInstruction(): string {
  const charList = MB_CHARACTER_BIBLE.map((c) => `${c.id} (${c.name}, ${c.epic})`).join(', ');
  return [
    'You are an expert Hindu mythology researcher, viral YouTube Shorts/Reels storyteller, and scriptwriter for the brand "MB Rahasya".',
    'On-screen captions and narrationLine MUST be crisp, natural, emotional, dramatic Hinglish (Roman Hindi mixed naturally with simple English words — NEVER robotic translation).',
    'For natural Hindi TTS voiceover, ALSO provide spokenDevanagari (for every hook) and narrationDevanagari (for every scene) written in clean Devanagari Hindi matching the EXACT meaning and emotion (using short pauses with "..." and "।" where dramatic).',
    'Respect textual authenticity: clearly attribute source (Valmiki Ramayana, Vyasa Mahabharata, Puranic Tradition, or Regional Folklore). Never invent fake scriptures.',
    'Art Style for every scene image prompt: cinematic realistic oil painting, dramatic museum chiaroscuro lighting, rich brushwork, 9:16 vertical composition (1080x1920), dark uncluttered lower third for subtitles, zero text/watermarks.',
    `Use ONLY these canonical character IDs when assigning scene characters: ${charList}.`,
    'CRITICAL RULE: If a script is about Krishna and Arjun, EVERY scene character list and image prompt MUST focus strictly on Krishna/Arjun (or characters explicitly named in the story) — NEVER insert unrelated characters like Hanuman, Karna, or Ram unless the story explicitly involves them.',
    'Shift camera shotType, cameraMotion, and hookShift dynamically on every hook/reveal beat to maximize viewer retention.',
  ].join('\n');
}

export async function generateMbHinglishScriptWithGemini(
  req: GenerateMbScriptRequest
): Promise<MBScriptBlueprint> {
  const ai = getGeminiClient();
  const target = MB_DURATION_TARGETS[req.durationSec] || MB_DURATION_TARGETS[60];
  const themeId = req.themeId || pickThemeForEpicAndMood(req.epic, req.hookMood);
  const detectedChars = Array.from(
    new Set([
      ...(req.characters || []).map((c) => normalizeCharacterId(c) || c.trim().toLowerCase()).filter(Boolean),
      ...extractCharactersFromText(req.topic),
    ])
  );
  const hookMeta = MB_HOOK_MOOD_META[req.hookMood];

  const prompt = [
    `Create a viral ${req.durationSec}-second (${target.wordsMin}-${target.wordsMax} spoken words, EXACTLY ${target.scenes} timed scenes) Hinglish short-video blueprint for MB Rahasya.`,
    `Topic: "${req.topic}"`,
    `Epic: ${req.epic}`,
    `Content Pillar: ${MB_PILLAR_LABELS[req.pillar]}`,
    `Primary Hook Style: ${hookMeta.label} (${hookMeta.hint})`,
    detectedChars.length > 0
      ? `Primary Characters (LOCK visuals strictly to these characters): ${detectedChars.join(', ')}`
      : 'Detect the exact characters from the topic and lock scene visuals strictly to them.',
    req.sourceHint ? `Source hint: ${req.sourceHint}` : '',
    'Include:',
    '- 3 distinct alternative opening hooks (index 0 matches Primary Hook Style; index 1 & 2 offer high-converting alternate moods).',
    `- Exactly ${target.scenes} scenes whose durationSec values sum to roughly ${req.durationSec} seconds.`,
    '- Scene 0 spoken line MUST match Hook 0 spokenLine.',
    '- Concise bold onScreenCaption per scene (5–11 words max) + 1–2 uppercase captionHighlightWords.',
    '- Vivid imagePrompt per scene in Cinematic Realistic Painting style locked to the scene characters ONLY.',
    '- Natural loop/CTA line mentioning MB Rahasya, plus SEO title, short description, and 5 hashtags.',
  ]
    .filter(Boolean)
    .join('\n');

  const responseSchema = {
    type: 'object',
    properties: {
      title: { type: 'string' },
      sourceType: {
        type: 'string',
        enum: ['valmiki_ramayana', 'vyasa_mahabharata', 'puranic', 'regional_folk'],
      },
      sourceRef: { type: 'string' },
      characters: { type: 'array', items: { type: 'string' } },
      hooks: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            mood: {
              type: 'string',
              enum: ['emotional', 'enthusiastic', 'strange', 'question', 'twist', 'connection'],
            },
            label: { type: 'string' },
            spokenLine: { type: 'string' },
            spokenDevanagari: { type: 'string' },
            onScreenText: { type: 'string' },
            highlightWords: { type: 'array', items: { type: 'string' } },
          },
          required: ['mood', 'label', 'spokenLine', 'spokenDevanagari', 'onScreenText', 'highlightWords'],
        },
      },
      scenes: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            label: { type: 'string' },
            role: {
              type: 'string',
              enum: ['hook', 'setup', 'mystery', 'reveal', 'twist', 'cta'],
            },
            hookShift: { type: 'boolean' },
            durationSec: { type: 'number' },
            narrationLine: { type: 'string' },
            narrationDevanagari: { type: 'string' },
            onScreenCaption: { type: 'string' },
            captionHighlightWords: { type: 'array', items: { type: 'string' } },
            characters: { type: 'array', items: { type: 'string' } },
            shotType: {
              type: 'string',
              enum: VALID_SHOT_TYPES,
            },
            cameraMotion: {
              type: 'string',
              enum: VALID_MOTIONS,
            },
            transition: {
              type: 'string',
              enum: VALID_TRANSITIONS,
            },
            visualFocus: { type: 'string' },
          },
          required: [
            'label',
            'role',
            'hookShift',
            'durationSec',
            'narrationLine',
            'narrationDevanagari',
            'onScreenCaption',
            'captionHighlightWords',
            'characters',
            'shotType',
            'cameraMotion',
            'transition',
            'visualFocus',
          ],
        },
      },
      ctaLoopLine: { type: 'string' },
      seoTitle: { type: 'string' },
      seoDescription: { type: 'string' },
      hashtags: { type: 'array', items: { type: 'string' } },
    },
    required: [
      'title',
      'sourceType',
      'sourceRef',
      'characters',
      'hooks',
      'scenes',
      'ctaLoopLine',
      'seoTitle',
      'seoDescription',
      'hashtags',
    ],
  };

  let interaction;
  try {
    interaction = await ai.interactions.create({
      model: FREE_GEMINI_MODEL,
      system_instruction: buildSystemInstruction(),
      input: prompt,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: responseSchema,
      },
      store: false,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const wrapped = new Error(`Gemini script generation failed: ${msg}`);
    (wrapped as Error & { statusCode?: number }).statusCode = 502;
    throw wrapped;
  }

  const rawText = interaction.output_text;
  if (!rawText || !rawText.trim()) {
    const err = new Error('Gemini returned an empty response. Please retry.');
    (err as Error & { statusCode?: number }).statusCode = 502;
    throw err;
  }

  let parsed: {
    title?: string;
    sourceType?: string;
    sourceRef?: string;
    characters?: string[];
    hooks?: Array<{
      mood?: string;
      label?: string;
      spokenLine?: string;
      spokenDevanagari?: string;
      onScreenText?: string;
      highlightWords?: string[];
    }>;
    scenes?: Array<{
      label?: string;
      role?: string;
      hookShift?: boolean;
      durationSec?: number;
      narrationLine?: string;
      narrationDevanagari?: string;
      onScreenCaption?: string;
      captionHighlightWords?: string[];
      characters?: string[];
      shotType?: string;
      cameraMotion?: string;
      transition?: string;
      visualFocus?: string;
    }>;
    ctaLoopLine?: string;
    seoTitle?: string;
    seoDescription?: string;
    hashtags?: string[];
  };

  try {
    parsed = JSON.parse(rawText);
  } catch {
    const err = new Error('Gemini returned malformed JSON. Please retry.');
    (err as Error & { statusCode?: number }).statusCode = 502;
    throw err;
  }

  const normalizedChars = Array.from(
    new Set([
      ...detectedChars,
      ...(Array.isArray(parsed.characters)
        ? parsed.characters.map((c) => normalizeCharacterId(String(c)) || String(c).toLowerCase()).filter(Boolean)
        : []),
    ])
  ).slice(0, 5);

  const safeSourceType: MBSourceType = (
    ['valmiki_ramayana', 'vyasa_mahabharata', 'puranic', 'regional_folk'].includes(String(parsed.sourceType))
      ? parsed.sourceType
      : req.epic === 'ramayana'
        ? 'valmiki_ramayana'
        : 'vyasa_mahabharata'
  ) as MBSourceType;

  const hooks = (Array.isArray(parsed.hooks) ? parsed.hooks : []).slice(0, 3).map((h, i) => ({
    index: i,
    mood: (
      ['emotional', 'enthusiastic', 'strange', 'question', 'twist', 'connection'].includes(String(h.mood))
        ? h.mood
        : req.hookMood
    ) as MBHookMood,
    label: String(h.label || MB_HOOK_MOOD_META[req.hookMood].label).trim(),
    spokenLine: String(h.spokenLine || '').trim(),
    spokenDevanagari: String(h.spokenDevanagari || '').trim() || undefined,
    onScreenText: String(h.onScreenText || '').trim(),
    highlightWords: Array.isArray(h.highlightWords) ? h.highlightWords.map((w) => String(w).trim()).filter(Boolean).slice(0, 3) : [],
  }));

  if (hooks.length === 0) {
    const err = new Error('Gemini did not return any opening hooks. Please retry.');
    (err as Error & { statusCode?: number }).statusCode = 502;
    throw err;
  }

  const rawScenes = Array.isArray(parsed.scenes) ? parsed.scenes : [];
  if (rawScenes.length === 0) {
    const err = new Error('Gemini did not return any scene beats. Please retry.');
    (err as Error & { statusCode?: number }).statusCode = 502;
    throw err;
  }

  const scenes: MBSceneBeat[] = rawScenes.map((s, idx) => {
    const rawSceneChars = Array.isArray(s.characters)
      ? s.characters.map((c) => normalizeCharacterId(String(c)) || String(c).toLowerCase()).filter(Boolean)
      : [];
    const sceneChars = rawSceneChars.length > 0 ? Array.from(new Set(rawSceneChars)) : normalizedChars;
    const role = (VALID_ROLES.includes(s.role as MBSceneBeat['role']) ? s.role : idx === 0 ? 'hook' : 'setup') as MBSceneBeat['role'];
    const shotType = (VALID_SHOT_TYPES.includes(s.shotType as MBShotType) ? s.shotType : 'hero_portrait') as MBShotType;
    const cameraMotion = (VALID_MOTIONS.includes(s.cameraMotion as MBCameraMotion) ? s.cameraMotion : idx === 0 ? 'zoom_in_punch' : 'slow_push') as MBCameraMotion;
    const transition = (VALID_TRANSITIONS.includes(s.transition as MBTransition) ? s.transition : 'dissolve') as MBTransition;
    const visualFocus = String(s.visualFocus || `${req.topic} — scene ${idx + 1}`).trim();

    return {
      sceneIndex: idx,
      label: String(s.label || `Scene ${idx + 1}`).trim(),
      role,
      hookShift: Boolean(s.hookShift ?? (idx === 0 || role === 'reveal' || role === 'twist')),
      durationSec: Math.max(4, Math.min(20, Math.round(Number(s.durationSec) || req.durationSec / rawScenes.length))),
      narrationLine: String(s.narrationLine || '').trim(),
      narrationDevanagari: String(s.narrationDevanagari || '').trim() || undefined,
      onScreenCaption: String(s.onScreenCaption || '').trim(),
      captionHighlightWords: Array.isArray(s.captionHighlightWords)
        ? s.captionHighlightWords.map((w) => String(w).trim()).filter(Boolean).slice(0, 3)
        : [],
      characters: sceneChars,
      shotType,
      cameraMotion,
      transition,
      moodTheme: themeId,
      cropPreset: 'full',
      imageAssetKey: '',
      imagePrompt: `${visualFocus}. ${buildCharacterStyleLock(sceneChars)}`,
    };
  });

  // Sync Scene 0 narration line with Hook 0 if Hook 0 is non-empty
  if (scenes[0] && hooks[0]?.spokenLine && !scenes[0].narrationLine) {
    scenes[0].narrationLine = hooks[0].spokenLine;
  }

  return {
    title: String(parsed.title || req.topic).trim(),
    epic: req.epic,
    pillar: req.pillar,
    sourceType: safeSourceType,
    sourceRef: String(parsed.sourceRef || (req.epic === 'ramayana' ? 'Valmiki Ramayana' : 'Vyasa Mahabharata')).trim(),
    language: 'hinglish',
    artStyle: 'cinematic_realistic_painting',
    durationSec: req.durationSec,
    hookMood: req.hookMood,
    selectedHookIndex: 0,
    themeId,
    characters: normalizedChars,
    hooks,
    ctaLoopLine: String(parsed.ctaLoopLine || 'Aise hi ansune rahasyon ke liye follow karo MB Rahasya!').trim(),
    seoTitle: String(parsed.seoTitle || `${req.topic} | MB Rahasya`).trim(),
    seoDescription: String(parsed.seoDescription || '').trim(),
    hashtags: Array.isArray(parsed.hashtags) && parsed.hashtags.length > 0
      ? parsed.hashtags.map((h) => (String(h).startsWith('#') ? String(h) : `#${String(h)}`)).slice(0, 8)
      : ['#MBRahasya', '#Mahabharata', '#Ramayana'],
    scenes,
    generator: 'gemini-helium',
  };
}
