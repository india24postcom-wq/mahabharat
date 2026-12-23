import type { AppDb } from '../db/app_db';
import {
  MB_BRAND_DEFAULTS,
  buildCharacterStyleLock,
  type MBEpic,
  type MBHookMood,
  type MBMoodThemeId,
  type MBPillar,
  type MBSceneBeat,
  type MBScriptBlueprint,
  type MBSourceType,
} from '../../shared/mbRahasyaTypes';
import { MB_DESIGN_CATALOG, MB_HOOK_CATALOG } from '../../shared/mbDesignsCatalog';

export interface CuratedStorySeed {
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
  hooks: Array<{ mood: MBHookMood; label: string; spokenLine: string; onScreenText: string; highlightWords: string[] }>;
  ctaLoopLine: string;
  hashtags: string[];
  scenes: Array<{
    label: string;
    role: MBSceneBeat['role'];
    hookShift: boolean;
    durationSec: number;
    narrationLine: string;
    onScreenCaption: string;
    captionHighlightWords: string[];
    characters: string[];
    shotType: MBSceneBeat['shotType'];
    cameraMotion: MBSceneBeat['cameraMotion'];
    transition: MBSceneBeat['transition'];
    moodTheme?: MBMoodThemeId;
    cropPreset: MBSceneBeat['cropPreset'];
    visualFocus: string;
  }>;
}

export const CURATED_MB_STORIES: CuratedStorySeed[] = [
  {
    storyKey: 'krishna_arjun_hanuman_ratha_explode',
    epic: 'mahabharata',
    pillar: 'secret_event',
    sourceType: 'vyasa_mahabharata',
    sourceRef: 'Mahabharata, Shalya Parva (Ch. 62)',
    title: 'Krishna ne Arjun ko Rath se Pehle Kyun Utara?',
    summary: 'Yuddh khatam hote hi jaise hi Krishna aur Arjun rath se utre, Arjun ka divya rath aag ka gola ban kar rakh ho gaya. Kyun?',
    characters: ['krishna', 'arjun'],
    defaultHookMood: 'question',
    defaultTheme: 'kurukshetra_ember',
    hooks: [
      {
        mood: 'question',
        label: 'Question Hook',
        spokenLine: 'Yuddh jeetne ke baad Krishna ne Arjun ko rath se pehle kyun utara? Jab Arjun utre, agle hi pal kuch aisa hua jo hosh uda dega!',
        onScreenText: 'Krishna ne Arjun ko pehle KYUN utara?',
        highlightWords: ['KYUN', 'utara'],
      },
      {
        mood: 'strange',
        label: 'Strange Hook',
        spokenLine: 'Kurukshetra ke 18 din tak jo rath sabse khatarnak astron se nahi toota... woh bina kisi ke chhue ek second mein rakh ho gaya!',
        onScreenText: 'Bina chhue RAKH ho gaya Arjun ka Rath!',
        highlightWords: ['RAKH', 'Rath'],
      },
      {
        mood: 'emotional',
        label: 'Emotional Hook',
        spokenLine: 'Arjun ko laga tha woh apni taqat se yuddh jeete hain... par us aakhiri shaam Krishna ki khamoshi ne sab sach bol diya.',
        onScreenText: 'Uss aakhiri shaam ka ASLI SACH',
        highlightWords: ['ASLI', 'SACH'],
      },
    ],
    ctaLoopLine: 'Aise hi Krishna aur Arjun ke ansune rahasyon ke liye follow karo MB Rahasya!',
    hashtags: ['#MBRahasya', '#KrishnaArjun', '#Mahabharata', '#Kurukshetra', '#UntoldStory'],
    scenes: [
      {
        label: 'Hook — The Last Evening',
        role: 'hook',
        hookShift: true,
        durationSec: 9,
        narrationLine: 'Yuddh jeetne ke baad Krishna ne Arjun ko rath se pehle kyun utara? Jab Arjun utre, agle hi pal kuch aisa hua jo hosh uda dega!',
        onScreenCaption: 'Krishna ne Arjun ko rath se PEHLE kyun utara?',
        captionHighlightWords: ['PEHLE', 'kyun'],
        characters: ['krishna', 'arjun'],
        shotType: 'duo_confrontation',
        cameraMotion: 'zoom_in_punch',
        transition: 'fadeblack',
        moodTheme: 'kurukshetra_ember',
        cropPreset: 'full',
        visualFocus: 'Golden war chariot of Krishna and Arjun at smoky fiery Kurukshetra sunset',
      },
      {
        label: 'Setup — 18 Days of Fire',
        role: 'setup',
        hookShift: false,
        durationSec: 10,
        narrationLine: '18 din tak iss rath ne Bhishma ke baan, Drona ke astra, aur Karna ke divya prahar jhele... par yeh rath ek baar bhi nahi hila.',
        onScreenCaption: '18 din tak iss rath ne DIVYA ASTRA jhele',
        captionHighlightWords: ['DIVYA', 'ASTRA'],
        characters: ['arjun'],
        shotType: 'action_midshot',
        cameraMotion: 'pan_right',
        transition: 'dissolve',
        moodTheme: 'kurukshetra_ember',
        cropPreset: 'closeup_center',
        visualFocus: 'Arjun gripping Gandiva bow amidst golden arrows and swirling battlefield dust',
      },
      {
        label: 'Mystery — Krishna Stops Him',
        role: 'mystery',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Jab Arjun ne kaha pehle aap utriye Madhava, toh Krishna muskuraye aur bole — nahi Partha, aaj pehle tum niche jao.',
        onScreenCaption: 'Krishna muskuraye: "Aaj PEHLE tum utro Partha"',
        captionHighlightWords: ['PEHLE', 'Partha'],
        characters: ['krishna'],
        shotType: 'dramatic_closeup',
        cameraMotion: 'slow_push',
        transition: 'fade',
        moodTheme: 'dwarka_sapphire',
        cropPreset: 'closeup_top',
        visualFocus: 'Close-up of Lord Krishna serene knowing smile with peacock crown in indigo twilight',
      },
      {
        label: 'Reveal — The Chariot Explodes',
        role: 'reveal',
        hookShift: true,
        durationSec: 11,
        narrationLine: 'Jaise hi Arjun niche kadam rakhte hain, aur Krishna lagam chhodte hain... dhwaja par baithe Hanumanji hawa mein udaan bhar lete hain aur agle hi pal rath jal kar rakh ban jata hai!',
        onScreenCaption: 'Palak jhapakte hi RATH aag ka gola ban gaya!',
        captionHighlightWords: ['RATH', 'aag'],
        characters: ['krishna', 'arjun'],
        shotType: 'divine_reveal',
        cameraMotion: 'pull_out_reveal',
        transition: 'fadeblack',
        moodTheme: 'kurukshetra_ember',
        cropPreset: 'detail_zoom',
        visualFocus: 'Dramatic molten embers surging around golden chariot wheel under dark crimson sky',
      },
      {
        label: 'Twist — The Truth Spoken',
        role: 'twist',
        hookShift: true,
        durationSec: 11,
        narrationLine: 'Tab Krishna ne bataya — yeh rath toh Drona aur Karna ke astron se pehle hi bhasm ho chuka tha. Bas mere aur Hanuman ke sankalp ne ise ab tak bacha rakha tha!',
        onScreenCaption: 'Yeh rath PEHLE hi bhasm ho chuka tha!',
        captionHighlightWords: ['PEHLE', 'bhasm'],
        characters: ['krishna'],
        shotType: 'hero_portrait',
        cameraMotion: 'slow_push',
        transition: 'dissolve',
        moodTheme: 'dwarka_sapphire',
        cropPreset: 'closeup_center',
        visualFocus: 'Cosmic blue portrait of Lord Krishna radiating calm divine truth',
      },
      {
        label: 'CTA — Loop',
        role: 'cta',
        hookShift: false,
        durationSec: 8,
        narrationLine: 'Ahankar hamesha yuddh ke baad toot-ta hai. Aise hi ansune rahasyon ke liye follow karo MB Rahasya!',
        onScreenCaption: 'Follow MB Rahasya — Roz Naya Rahasya',
        captionHighlightWords: ['MB', 'Rahasya'],
        characters: ['krishna', 'arjun'],
        shotType: 'establishing_wide',
        cameraMotion: 'drift_up',
        transition: 'fade',
        moodTheme: 'kurukshetra_ember',
        cropPreset: 'pan_frame_right',
        visualFocus: 'Wide twilight vista of Krishna and Arjun standing beside smoking horizon',
      },
    ],
  },
  {
    storyKey: 'krishna_arjun_surya_eclipse_secret',
    epic: 'mahabharata',
    pillar: 'mystery',
    sourceType: 'vyasa_mahabharata',
    sourceRef: 'Mahabharata, Drona Parva (Ch. 146)',
    title: '14ve Din Soorya ko Kisne Chhupaya Tha?',
    summary: 'Kya sach mein Krishna ne Sudarshan Chakra se suraj chhupaya tha? Jaaniye Vyasa Mahabharata mein likha asli rahasya!',
    characters: ['krishna', 'arjun'],
    defaultHookMood: 'twist',
    defaultTheme: 'dwarka_sapphire',
    hooks: [
      {
        mood: 'twist',
        label: 'Plot Twist Hook',
        spokenLine: 'Aapne suna hoga ki Krishna ne Sudarshan Chakra se sooraj chhupa diya tha... par asli Mahabharata mein kuch aur hi likha hai!',
        onScreenText: 'Sudarshan se suraj? ASLI SACH dekho!',
        highlightWords: ['ASLI', 'SACH'],
      },
      {
        mood: 'question',
        label: 'Question Hook',
        spokenLine: 'Abhimanyu ki maut ke baad Arjun ne aag mein koodne ki kasam khayi... phir dopahar mein hi raat kaise ho gayi?',
        onScreenText: 'Dopahar mein RAAT kaise ho gayi?',
        highlightWords: ['RAAT', 'kaise'],
      },
      {
        mood: 'enthusiastic',
        label: 'Enthusiastic Hook',
        spokenLine: 'Arjun ki sabse khatarnak kasam aur Krishna ki sabse tezz chaal — jise sunkar poori Kaurav sena jaal mein phans gayi!',
        onScreenText: 'Krishna ki SABSE khatarnak chaal!',
        highlightWords: ['SABSE', 'khatarnak'],
      },
    ],
    ctaLoopLine: 'Kya aap yeh fact jaante the? Comment mein "Jay Shri Krishna" likhein aur follow karein!',
    hashtags: ['#MBRahasya', '#Krishna', '#Arjun', '#Jayadratha', '#MahabharataFacts'],
    scenes: [
      {
        label: 'Hook — The Myth vs Text',
        role: 'hook',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Aapne suna hoga ki Krishna ne Sudarshan Chakra se sooraj chhupa diya tha... par asli Mahabharata mein kuch aur hi likha hai!',
        onScreenCaption: 'Sudarshan se sooraj? ASLI SACH alag hai!',
        captionHighlightWords: ['ASLI', 'SACH'],
        characters: ['krishna'],
        shotType: 'dramatic_closeup',
        cameraMotion: 'zoom_in_punch',
        transition: 'fadeblack',
        moodTheme: 'dwarka_sapphire',
        cropPreset: 'closeup_top',
        visualFocus: 'Intense cosmic portrait of Lord Krishna with glowing eyes in indigo eclipse light',
      },
      {
        label: 'Setup — Arjun Oath',
        role: 'setup',
        hookShift: false,
        durationSec: 10,
        narrationLine: '14ve din Arjun ne pratigya li thi — agar sooryast se pehle Jayadratha ko nahi maara, toh main khud aag mein sama jaunga.',
        onScreenCaption: 'Sooryast se pehle Jayadratha, warna AGNI SAMAADHI',
        captionHighlightWords: ['AGNI', 'SAMAADHI'],
        characters: ['arjun'],
        shotType: 'hero_portrait',
        cameraMotion: 'slow_push',
        transition: 'dissolve',
        moodTheme: 'kurukshetra_ember',
        cropPreset: 'closeup_center',
        visualFocus: 'Fierce Arjun drawing Gandiva bow with burning resolve at fiery dusk',
      },
      {
        label: 'Mystery — Sudden Darkness',
        role: 'mystery',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Shaam ke waqt achanak Kurukshetra mein ghor andhera chha gaya. Jayadratha khushi se bahar nikal kar hasne laga aur upar aasmaan dekhne laga.',
        onScreenCaption: 'Achanak andhera! Jayadratha JAAL mein phans gaya',
        captionHighlightWords: ['JAAL', 'phans'],
        characters: ['krishna', 'arjun'],
        shotType: 'duo_confrontation',
        cameraMotion: 'pan_left',
        transition: 'fade',
        moodTheme: 'dwarka_sapphire',
        cropPreset: 'pan_frame_left',
        visualFocus: 'Krishna leaning quietly toward Arjun on shadowed chariot under darkened sun',
      },
      {
        label: 'Reveal — Yoga-Maya Darkness',
        role: 'reveal',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Vyasa Mahabharata ke mutabik Krishna ne Chakra nahi, balki apni Yoga-Maya se sirf dhundh aur badalon ka andhera rach diya tha!',
        onScreenCaption: 'Chakra nahi — YOGA-MAYA ka andhera tha!',
        captionHighlightWords: ['YOGA-MAYA', 'andhera'],
        characters: ['krishna'],
        shotType: 'divine_reveal',
        cameraMotion: 'pull_out_reveal',
        transition: 'fadeblack',
        moodTheme: 'dwarka_sapphire',
        cropPreset: 'full',
        visualFocus: 'Lord Krishna silhouetted against mystic eclipse clouds and blue cosmic rays',
      },
      {
        label: 'Action — The Final Arrow',
        role: 'twist',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Usi pal Krishna ne kaha — Partha, sooraj abhi dooba nahi hai! Aur Arjun ke ek hi Gandiva baan ne khel khatam kar diya.',
        onScreenCaption: '"Partha, sooraj abhi DOOBA nahi hai!"',
        captionHighlightWords: ['DOOBA', 'nahi'],
        characters: ['arjun'],
        shotType: 'action_midshot',
        cameraMotion: 'zoom_in_punch',
        transition: 'smoothleft',
        moodTheme: 'kurukshetra_ember',
        cropPreset: 'closeup_right',
        visualFocus: 'Arjun releasing blazing golden arrow from Gandiva bow',
      },
      {
        label: 'CTA',
        role: 'cta',
        hookShift: false,
        durationSec: 8,
        narrationLine: 'Kya aap yeh fact pehle jaante the? Comment mein "Jay Shri Krishna" likho aur follow karo MB Rahasya!',
        onScreenCaption: 'Follow MB Rahasya — Asli Granthon ka Sach',
        captionHighlightWords: ['MB', 'Rahasya'],
        characters: ['krishna', 'arjun'],
        shotType: 'establishing_wide',
        cameraMotion: 'drift_up',
        transition: 'fade',
        moodTheme: 'dwarka_sapphire',
        cropPreset: 'full',
        visualFocus: 'Krishna and Arjun framed wide against fading golden-indigo battlefield horizon',
      },
    ],
  },
  {
    storyKey: 'krishna_arjun_shiva_pashupata',
    epic: 'mahabharata',
    pillar: 'hidden_fact',
    sourceType: 'vyasa_mahabharata',
    sourceRef: 'Mahabharata, Vana Parva (Kairata Parva)',
    title: 'Jab Arjun ne Shivji par Baan Chala Diya',
    summary: 'Yuddh se pehle Arjun ne ek Kirat shikari se yuddh kiya — aur haar ke baad unhe pata chala woh samne Mahadev the!',
    characters: ['arjun', 'krishna'],
    defaultHookMood: 'enthusiastic',
    defaultTheme: 'kailash_silver',
    hooks: [
      {
        mood: 'enthusiastic',
        label: 'Enthusiastic Hook',
        spokenLine: 'Ek baar Arjun ne bina jaane khud Mahadev par baan chala diya tha — aur unke saare teer shunya ban gaye!',
        onScreenText: 'Arjun ne KHUD MAHADEV par baan chala diya!',
        highlightWords: ['MAHADEV', 'baan'],
      },
      {
        mood: 'question',
        label: 'Question Hook',
        spokenLine: 'Gandiva dhanush duniya mein ajey tha... phir ek aam shikari ne use ek haath se kaise rok diya?',
        onScreenText: 'Kaise RUK GAYA ajey Gandiva?',
        highlightWords: ['RUK', 'GAYA'],
      },
      {
        mood: 'strange',
        label: 'Strange Hook',
        spokenLine: 'Arjun ne mitti ke shivling par phool chadhaye... aur woh phool uss shikari ke sar par dikhayi diye!',
        onScreenText: 'Shivling ke phool SHIKARI ke sar par!',
        highlightWords: ['SHIKARI', 'phool'],
      },
    ],
    ctaLoopLine: 'Har Har Mahadev comment karein aur aisi hi veer-gathaon ke liye follow karein MB Rahasya!',
    hashtags: ['#MBRahasya', '#Arjun', '#Mahadev', '#Pashupatastra', '#Mahabharata'],
    scenes: [
      {
        label: 'Hook',
        role: 'hook',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Ek baar Arjun ne bina jaane khud Mahadev par baan chala diya tha — aur unke saare teer hawa mein hi gayab ho gaye!',
        onScreenCaption: 'Arjun ke saare teer GAYAB ho gaye!',
        captionHighlightWords: ['GAYAB', 'teer'],
        characters: ['arjun'],
        shotType: 'action_midshot',
        cameraMotion: 'zoom_in_punch',
        transition: 'fadeblack',
        moodTheme: 'kailash_silver',
        cropPreset: 'closeup_top',
        visualFocus: 'Arjun standing astonished in moonlit forest gripping Gandiva bow',
      },
      {
        label: 'Setup',
        role: 'setup',
        hookShift: false,
        durationSec: 10,
        narrationLine: 'Krishna ke ishaare par Arjun Himalaya mein Pashupatastra pane ki tapasya kar rahe the. Tabhi ek suar ke shikar ko lekar unka ek shikari se vivaad ho gaya.',
        onScreenCaption: 'Krishna ke ishaare par Himalaya mein tapasya',
        captionHighlightWords: ['Himalaya', 'tapasya'],
        characters: ['krishna', 'arjun'],
        shotType: 'duo_confrontation',
        cameraMotion: 'slow_push',
        transition: 'dissolve',
        moodTheme: 'kailash_silver',
        cropPreset: 'pan_frame_left',
        visualFocus: 'Krishna calmly advising Arjun against silver mountain dawn mist',
      },
      {
        label: 'Reveal',
        role: 'reveal',
        hookShift: true,
        durationSec: 11,
        narrationLine: 'Arjun thak kar rakt se bheeg gaye aur mitti ke shivling par phool chadhaye. Agle hi pal woh saare phool uss shikari ke sar par chamak rahe the!',
        onScreenCaption: 'Shivling ke phool SHIKARI ke sar par chamke!',
        captionHighlightWords: ['SHIKARI', 'chamke'],
        characters: ['arjun'],
        shotType: 'divine_reveal',
        cameraMotion: 'pull_out_reveal',
        transition: 'fade',
        moodTheme: 'kailash_silver',
        cropPreset: 'full',
        visualFocus: 'Arjun kneeling in silver cosmic forest radiance with bowed head',
      },
      {
        label: 'Twist',
        role: 'twist',
        hookShift: true,
        durationSec: 9,
        narrationLine: 'Woh shikari swayam Bhagwan Shiv the! Arjun ke sahas se khush hokar unhe mila duniya ka sabse khatarnak astra — Pashupatastra.',
        onScreenCaption: 'Prasann hokar Shivji ne diya PASHUPATASTRA',
        captionHighlightWords: ['PASHUPATASTRA'],
        characters: ['arjun'],
        shotType: 'artifact_detail',
        cameraMotion: 'slow_push',
        transition: 'dissolve',
        moodTheme: 'dwarka_sapphire',
        cropPreset: 'detail_zoom',
        visualFocus: 'Glowing cosmic arrow energy gathering along Gandiva bowstring',
      },
      {
        label: 'CTA',
        role: 'cta',
        hookShift: false,
        durationSec: 7,
        narrationLine: 'Har Har Mahadev comment karo aur aise hi ansune rahasyon ke liye follow karo MB Rahasya!',
        onScreenCaption: 'Follow MB Rahasya — Roz Naya Rahasya',
        captionHighlightWords: ['MB', 'Rahasya'],
        characters: ['krishna', 'arjun'],
        shotType: 'establishing_wide',
        cameraMotion: 'drift_up',
        transition: 'fade',
        moodTheme: 'kailash_silver',
        cropPreset: 'pan_frame_right',
        visualFocus: 'Wide heroic silhouette of Krishna and Arjun in twilight glow',
      },
    ],
  },
  {
    storyKey: 'karna_kavach_surya_warning',
    epic: 'mahabharata',
    pillar: 'untold_story',
    sourceType: 'vyasa_mahabharata',
    sourceRef: 'Mahabharata, Vana Parva (Kundalaharana Parva)',
    title: 'Raat ko Surya Dev ne Karna ko Kya Warning Di?',
    summary: 'Indra Dev ke Brahmin bhes mein aane se pehle raat ko Surya Dev ne Karna ko samjhaya tha — phir bhi Karna ne kavach kyun diya?',
    characters: ['karna', 'surya', 'indra'],
    defaultHookMood: 'emotional',
    defaultTheme: 'kurukshetra_ember',
    hooks: [
      {
        mood: 'emotional',
        label: 'Emotional Hook',
        spokenLine: 'Karna ko pehle hi pata tha ki daan dene se uski maut pakki hai... phir bhi usne apni chhaati cheer kar kavach de diya!',
        onScreenText: 'Maut JAANKAR bhi kavach kyun diya?',
        highlightWords: ['JAANKAR', 'kavach'],
      },
      {
        mood: 'question',
        label: 'Question Hook',
        spokenLine: 'Jab khud Surya Dev ne Karna ko mana kiya, toh Karna ne apne pita ko kya jawab diya?',
        onScreenText: 'Karna ka woh KHATARNAK jawab!',
        highlightWords: ['KHATARNAK', 'jawab'],
      },
      {
        mood: 'twist',
        label: 'Plot Twist Hook',
        spokenLine: 'Kavach ke badle Indra ko bhi kuch aisa dena pada tha... jiske baad Krishna tak chinta mein aa gaye!',
        onScreenText: 'Kavach ke badle mila KHATARNAK var!',
        highlightWords: ['KHATARNAK', 'var'],
      },
    ],
    ctaLoopLine: 'Danveer Karna ke liye comment mein "Naman" likhein aur follow karein MB Rahasya!',
    hashtags: ['#MBRahasya', '#Karna', '#Suryaputra', '#Mahabharata', '#DanveerKarna'],
    scenes: [
      {
        label: 'Hook',
        role: 'hook',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Karna ko pehle hi pata tha ki kavach dene se uski maut pakki hai... phir bhi usne muskura kar apni chhaati cheer di!',
        onScreenCaption: 'Maut jaankar bhi Karna ne KAVACH de diya!',
        captionHighlightWords: ['KAVACH', 'de'],
        characters: ['karna'],
        shotType: 'hero_portrait',
        cameraMotion: 'zoom_in_punch',
        transition: 'fadeblack',
        moodTheme: 'kurukshetra_ember',
        cropPreset: 'closeup_top',
        visualFocus: 'Karna stoic noble portrait backlit by blazing amber sunrise',
      },
      {
        label: 'Warning from Surya Dev',
        role: 'setup',
        hookShift: false,
        durationSec: 11,
        narrationLine: 'Uss raat khud Surya Dev sapne mein aaye aur bole — Putra, kal Indra Brahmin ban kar tumhara kavach maangenge. Mat dena, warna tumhare praan khatre mein pad jayenge.',
        onScreenCaption: 'Surya Dev ki chetavni: "Kavach MAT dena!"',
        captionHighlightWords: ['MAT', 'dena'],
        characters: ['karna', 'surya'],
        shotType: 'divine_reveal',
        cameraMotion: 'slow_push',
        transition: 'dissolve',
        moodTheme: 'kurukshetra_ember',
        cropPreset: 'full',
        visualFocus: 'Blazing solar aura framing Karna in golden kavach and kundal at dawn',
      },
      {
        label: 'Karna Reply',
        role: 'mystery',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Par Karna ne kaha — Pita ji, jisko duniya Danveer kehti hai, agar wahi jaan bacha kar daan na de, toh aisi zindagi se yash behtar hai!',
        onScreenCaption: '"Jaan se badhkar YASH hota hai!"',
        captionHighlightWords: ['YASH', 'hota'],
        characters: ['karna'],
        shotType: 'dramatic_closeup',
        cameraMotion: 'slow_push',
        transition: 'fade',
        moodTheme: 'kurukshetra_ember',
        cropPreset: 'closeup_center',
        visualFocus: 'Karna proud emotional gaze with glowing golden kundal earrings',
      },
      {
        label: 'The Secret Exchange',
        role: 'reveal',
        hookShift: true,
        durationSec: 11,
        narrationLine: 'Agli subah kavach kaat kar dete hi sharminda Indra ne Karna ko di Vasavi Shakti — ek aisa astra jo kisi ko bhi, yahan tak ki Arjun ko bhi maar sakta tha!',
        onScreenCaption: 'Badle mein mili VASAVI SHAKTI — ek baar ka kaal!',
        captionHighlightWords: ['VASAVI', 'SHAKTI'],
        characters: ['karna', 'indra'],
        shotType: 'artifact_detail',
        cameraMotion: 'pan_right',
        transition: 'fadeblack',
        moodTheme: 'lanka_obsidian',
        cropPreset: 'detail_zoom',
        visualFocus: 'Molten golden kavach armor gleaming with blazing lightning glow',
      },
      {
        label: 'CTA',
        role: 'cta',
        hookShift: false,
        durationSec: 8,
        narrationLine: 'Kya itihas mein Karna jaisa koi doosra daani tha? Comment mein apni raay likho aur follow karo MB Rahasya!',
        onScreenCaption: 'Follow MB Rahasya — Untold Mahabharata',
        captionHighlightWords: ['MB', 'Rahasya'],
        characters: ['karna'],
        shotType: 'establishing_wide',
        cameraMotion: 'drift_up',
        transition: 'fade',
        moodTheme: 'kurukshetra_ember',
        cropPreset: 'pan_frame_left',
        visualFocus: 'Wide sunrise painting of Karna standing unwavering against orange sky',
      },
    ],
  },
  {
    storyKey: 'barbarika_three_arrows_mystery',
    epic: 'mahabharata',
    pillar: 'forgotten_character',
    sourceType: 'puranic',
    sourceRef: 'Skanda Purana, Maheswara Khanda',
    title: 'Barbarika ke 3 Baan Jo 1 Minute mein Yuddh Khatam Kar Dete',
    summary: 'Bheem ke pote Barbarika ke paas aisi shakti thi ki woh 60 second mein Mahabharat khatam kar deta — phir Krishna ne uska sar kyun maanga?',
    characters: ['barbarika', 'krishna'],
    defaultHookMood: 'strange',
    defaultTheme: 'dwarka_sapphire',
    hooks: [
      {
        mood: 'strange',
        label: 'Strange Hook',
        spokenLine: 'Ek kata hua sir... jisne pahad ki choti par baith kar 18 din tak poora Mahabharat apni aankhon se dekha!',
        onScreenText: 'Ek KATA HUA SIR jisne 18 din yuddh dekha!',
        highlightWords: ['KATA', 'SIR'],
      },
      {
        mood: 'question',
        label: 'Question Hook',
        spokenLine: 'Sirf 3 baan mein poora yuddh khatam! Toh phir Krishna ne uss yoddha ko yuddh mein kyun nahi khelne diya?',
        onScreenText: 'Sirf 3 BAAN mein Mahabharat khatam?',
        highlightWords: ['3', 'BAAN'],
      },
      {
        mood: 'emotional',
        label: 'Emotional Hook',
        spokenLine: 'Shyam ne jab ek chote yoddha se uska sar maanga, toh badle mein use poori Kalyug ki sabse badi pehchan mili.',
        onScreenText: 'Kaise bane Barbarika… KHATU SHYAM?',
        highlightWords: ['KHATU', 'SHYAM'],
      },
    ],
    ctaLoopLine: 'Comment mein "Hare Ka Sahara" likhein aur aise hi ansune yoddhaon ke liye follow karein MB Rahasya!',
    hashtags: ['#MBRahasya', '#Barbarika', '#KhatuShyam', '#Krishna', '#Mahabharata'],
    scenes: [
      {
        label: 'Hook — Severed Head Watching War',
        role: 'hook',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Ek kata hua sir... jisne pahad ki choti par baith kar 18 din tak poora Mahabharat apni aankhon se dekha!',
        onScreenCaption: '18 din tak ek pahad se YUDDH dekhne wala yoddha!',
        captionHighlightWords: ['18', 'YUDDH'],
        characters: ['barbarika', 'krishna'],
        shotType: 'hero_portrait',
        cameraMotion: 'zoom_in_punch',
        transition: 'fadeblack',
        moodTheme: 'dwarka_sapphire',
        cropPreset: 'closeup_top',
        visualFocus: 'Cosmic blue twilight portrait with mysterious divine gaze overlooking battlefield',
      },
      {
        label: 'Setup — Three Arrows',
        role: 'setup',
        hookShift: false,
        durationSec: 10,
        narrationLine: 'Ghatotkacha ke bete Barbarika ko 3 divya baan mile the — pehla shatru ko mark karta, doosra unhe bachaata jinhe bachana hai, aur teesra sabka sarvanash kar deta!',
        onScreenCaption: '3 divya baan — 1 minute mein YUDDH khatam!',
        captionHighlightWords: ['3', 'minute'],
        characters: ['barbarika'],
        shotType: 'action_midshot',
        cameraMotion: 'pan_right',
        transition: 'dissolve',
        moodTheme: 'kailash_silver',
        cropPreset: 'closeup_center',
        visualFocus: 'Youthful armored archer silhouette backlit by moonlit celestial mist',
      },
      {
        label: 'Twist — The Losing Side Oath',
        role: 'twist',
        hookShift: true,
        durationSec: 11,
        narrationLine: 'Par Barbarika ne apni maa ko vachan diya tha ki woh hamesha haarne wali taraf se ladega. Krishna samajh gaye — isse dono senaayein ek-ek karke khatam ho jayengi aur sirf Barbarika bachega!',
        onScreenCaption: '"Haarne wali taraf" ka vachan — dono sena khatam!',
        captionHighlightWords: ['Haarne', 'khatam'],
        characters: ['krishna'],
        shotType: 'dramatic_closeup',
        cameraMotion: 'slow_push',
        transition: 'fade',
        moodTheme: 'dwarka_sapphire',
        cropPreset: 'closeup_top',
        visualFocus: 'Lord Krishna deep thoughtful strategic expression in indigo moonlight',
      },
      {
        label: 'Reveal — Who Really Won',
        role: 'reveal',
        hookShift: true,
        durationSec: 11,
        narrationLine: 'Yuddh ke baad jab sab apni jeet ka daava karne lage, tab Barbarika ke sir ne kaha — Maine sirf do cheezein dekhi: Krishna ka Chakra chal raha tha aur Draupadi shakti ban kar yuddh kar rahi thi!',
        onScreenCaption: '"Maine sirf KRISHNA ka Chakra chalte dekha!"',
        captionHighlightWords: ['KRISHNA', 'Chakra'],
        characters: ['krishna'],
        shotType: 'divine_reveal',
        cameraMotion: 'pull_out_reveal',
        transition: 'fadeblack',
        moodTheme: 'dwarka_sapphire',
        cropPreset: 'full',
        visualFocus: 'Luminous blue cosmic aura of Lord Krishna watching above Kurukshetra',
      },
      {
        label: 'CTA',
        role: 'cta',
        hookShift: false,
        durationSec: 7,
        narrationLine: 'Aur isi balidaan ne unhe banaya — Khatu Shyam! Follow karo MB Rahasya aise hi ansune rahasyon ke liye!',
        onScreenCaption: 'Hare Ka Sahara — Follow MB Rahasya',
        captionHighlightWords: ['MB', 'Rahasya'],
        characters: ['barbarika', 'krishna'],
        shotType: 'establishing_wide',
        cameraMotion: 'drift_up',
        transition: 'fade',
        moodTheme: 'kailash_silver',
        cropPreset: 'pan_frame_left',
        visualFocus: 'Serene moonlit hilltop horizon with golden temple lamps',
      },
    ],
  },
  {
    storyKey: 'hanuman_surya_ram_sun_ring_mystery',
    epic: 'ramayana',
    pillar: 'mystery',
    sourceType: 'regional_folk',
    sourceRef: 'Ramayana Folklore & Puranic Traditions',
    title: 'Jab Hanumanji ko Ram ke Baare mein Sabse Bada Sach Pata Chala',
    summary: 'Ram ki anguthi paatal mein giri toh hazaaron anguthiyon ka dher mila! Vaasuki ne Hanumanji ko jo bataya usne waqt ka rahasya khol diya.',
    characters: ['hanuman', 'ram'],
    defaultHookMood: 'strange',
    defaultTheme: 'lanka_obsidian',
    hooks: [
      {
        mood: 'strange',
        label: 'Strange Hook',
        spokenLine: 'Paatal lok mein jab Hanumanji ne Shri Ram ki anguthi dhoondhi... wahan ek nahi, hazaaron bilkul ek jaisi anguthiyan thi!',
        onScreenText: 'Paatal mein HAZAARON Ram ki anguthiyan?',
        highlightWords: ['HAZAARON', 'anguthiyan'],
      },
      {
        mood: 'question',
        label: 'Question Hook',
        spokenLine: 'Kya Ramayana sirf ek baar hui thi? Hanumanji ko jo sach pata chala, woh mind-blowing hai!',
        onScreenText: 'Kya Ramayana SIRF ek baar hui?',
        highlightWords: ['SIRF', 'baat'],
      },
      {
        mood: 'connection',
        label: 'Epic Connection',
        spokenLine: 'Har yug mein wahi kahani, wahi Ram, wahi Hanuman — time loop ka sabse prachin Hindu rahasya!',
        onScreenText: 'Prachin Bharat ka TIME LOOP rahasya!',
        highlightWords: ['TIME', 'LOOP'],
      },
    ],
    ctaLoopLine: 'Jai Shri Ram comment karein aur aise hi cosmic rahasyon ke liye follow karein MB Rahasya!',
    hashtags: ['#MBRahasya', '#Hanuman', '#ShriRam', '#Ramayana', '#TimeLoop'],
    scenes: [
      {
        label: 'Hook',
        role: 'hook',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Paatal lok mein jab Hanumanji ne Shri Ram ki anguthi dhoondhi... wahan ek nahi, hazaaron bilkul ek jaisi anguthiyan rakhi thi!',
        onScreenCaption: 'Paatal mein HAZAARON ek jaisi anguthiyan!',
        captionHighlightWords: ['HAZAARON', 'anguthiyan'],
        characters: ['hanuman'],
        shotType: 'hero_portrait',
        cameraMotion: 'zoom_in_punch',
        transition: 'fadeblack',
        moodTheme: 'lanka_obsidian',
        cropPreset: 'closeup_top',
        visualFocus: 'Epic radiant Lord Hanuman gazing downward in awe against dark amber twilight',
      },
      {
        label: 'Setup',
        role: 'setup',
        hookShift: false,
        durationSec: 10,
        narrationLine: 'Jab Shri Ram ka dharti se jaane ka samay aaya, toh Yamraj ko rokne ke liye Ram ne apni anguthi ek chhoti si darar mein gira di aur Hanumanji ko use laane bheja.',
        onScreenCaption: 'Ram ne apni anguthi PAATAL mein gira di',
        captionHighlightWords: ['PAATAL', 'anguthi'],
        characters: ['ram'],
        shotType: 'establishing_wide',
        cameraMotion: 'slow_push',
        transition: 'dissolve',
        moodTheme: 'ayodhya_dawn',
        cropPreset: 'full',
        visualFocus: 'Serene Lord Ram standing in misty golden dawn forest holding Kodanda bow',
      },
      {
        label: 'Reveal',
        role: 'reveal',
        hookShift: true,
        durationSec: 11,
        narrationLine: 'Naagraj Vaasuki muskuraye aur bole — Yeh sab anguthiyan pichhle kalpon ke Ram ki hain! Har baar jab Ram jaate hain, ek Hanuman yahan tak aata hai.',
        onScreenCaption: '"Yeh sab pichhle YUGON ke Ram ki hain!"',
        captionHighlightWords: ['YUGON', 'Ram'],
        characters: ['hanuman'],
        shotType: 'divine_reveal',
        cameraMotion: 'pull_out_reveal',
        transition: 'fade',
        moodTheme: 'lanka_obsidian',
        cropPreset: 'detail_zoom',
        visualFocus: 'Hanuman amidst glowing ancient golden embers and deep shadowed cliffs',
      },
      {
        label: 'CTA',
        role: 'cta',
        hookShift: false,
        durationSec: 8,
        narrationLine: 'Waqt ek seedhi line nahi, ek chakra hai! Jai Shri Ram comment karo aur follow karo MB Rahasya!',
        onScreenCaption: 'Jai Shri Ram — Follow MB Rahasya',
        captionHighlightWords: ['MB', 'Rahasya'],
        characters: ['ram', 'hanuman'],
        shotType: 'establishing_wide',
        cameraMotion: 'drift_up',
        transition: 'fade',
        moodTheme: 'ayodhya_dawn',
        cropPreset: 'pan_frame_right',
        visualFocus: 'Golden dawn glow over ancient temple ruins and tranquil sky',
      },
    ],
  },
  {
    storyKey: 'urmila_14_years_sleep_sacrifice',
    epic: 'ramayana',
    pillar: 'forgotten_character',
    sourceType: 'regional_folk',
    sourceRef: 'Ramayana Folklore & Avadhi Tradition',
    title: 'Urmila ka 14 Saal ka Sabse Bada Balidaan',
    summary: 'Lakshman 14 saal tak jaag sake kyunki Ayodhya mein ek aisi stri thi jisne unke hisse ki poori neend apne upar le li thi.',
    characters: ['urmila', 'lakshman', 'ram'],
    defaultHookMood: 'emotional',
    defaultTheme: 'ayodhya_dawn',
    hooks: [
      {
        mood: 'emotional',
        label: 'Emotional Hook',
        spokenLine: 'Lakshman ke tyag ko poori duniya jaanti hai... par jisne 14 saal tak unke hisse ki neend apne upar le li, use sab bhool gaye.',
        onScreenText: '14 saal ki neend ka BHULA HUA balidaan!',
        highlightWords: ['BHULA', 'balidaan'],
      },
      {
        mood: 'question',
        label: 'Question Hook',
        spokenLine: 'Meghnad ko wahi maar sakta tha jo 14 saal tak na soya ho... par yeh insaan ke liye kaise mumkin hua?',
        onScreenText: '14 saal bina soye? KAISE hua?',
        highlightWords: ['KAISE', 'hua'],
      },
      {
        mood: 'twist',
        label: 'Hidden Fact',
        spokenLine: 'Ramayana ki sabse kam charcha hone wali veerangana ne akele Lanka yuddh jeetne ki chaabi di thi!',
        onScreenText: 'Lanka jeetne ki ASLI chaabi thi Urmila!',
        highlightWords: ['ASLI', 'Urmila'],
      },
    ],
    ctaLoopLine: 'Urmila ke is balidaan ko naman karne ke liye video save karo aur follow karo MB Rahasya!',
    hashtags: ['#MBRahasya', '#Urmila', '#Lakshman', '#Ramayana', '#ForgottenHero'],
    scenes: [
      {
        label: 'Hook',
        role: 'hook',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Lakshman ke tyag ko poori duniya jaanti hai... par jisne 14 saal tak unke hisse ki neend apne upar le li, use sab bhool gaye.',
        onScreenCaption: '14 saal ki neend — Urmila ka ANSUNAA tyag!',
        captionHighlightWords: ['ANSUNAA', 'tyag'],
        characters: ['urmila', 'lakshman'],
        shotType: 'hero_portrait',
        cameraMotion: 'slow_push',
        transition: 'fade',
        moodTheme: 'ayodhya_dawn',
        cropPreset: 'closeup_top',
        visualFocus: 'Quiet golden dawn sandstone palace chamber bathed in warm soft light',
      },
      {
        label: 'Setup',
        role: 'setup',
        hookShift: false,
        durationSec: 11,
        narrationLine: 'Vanvas ki pehli raat jab Nidra Devi Lakshman ke paas aayi, toh Lakshman ne haath jod kar kaha — mujhe 14 saal jagna hai, meri neend meri patni Urmila ko de do.',
        onScreenCaption: '"Meri 14 saal ki neend URMILA ko de do"',
        captionHighlightWords: ['URMILA', 'neend'],
        characters: ['lakshman', 'ram'],
        shotType: 'establishing_wide',
        cameraMotion: 'pan_left',
        transition: 'dissolve',
        moodTheme: 'dandaka_mist',
        cropPreset: 'full',
        visualFocus: 'Misty emerald forest clearing at first dawn with noble warrior bow silhouette',
      },
      {
        label: 'Reveal',
        role: 'reveal',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Urmila ne bina shikayat isey sweekar kiya. Aur isi ek tyag ne Lakshman ko woh yogya banaya jo Indrajit Meghnad ka vadh kar sake!',
        onScreenCaption: 'Isi balidaan se hua INDRAJIT ka ant!',
        captionHighlightWords: ['INDRAJIT', 'ant'],
        characters: ['ram', 'urmila'],
        shotType: 'divine_reveal',
        cameraMotion: 'pull_out_reveal',
        transition: 'fadeblack',
        moodTheme: 'ayodhya_dawn',
        cropPreset: 'closeup_center',
        visualFocus: 'Sacred saffron sunrise streaming through ancient Ayodhya temple arches',
      },
      {
        label: 'CTA',
        role: 'cta',
        hookShift: false,
        durationSec: 8,
        narrationLine: 'Itihas mein kuch balidaan shor nahi machate, par yug badal dete hain. Follow karo MB Rahasya!',
        onScreenCaption: 'Follow MB Rahasya — Ansuni Kathayein',
        captionHighlightWords: ['MB', 'Rahasya'],
        characters: ['ram'],
        shotType: 'establishing_wide',
        cameraMotion: 'drift_up',
        transition: 'fade',
        moodTheme: 'ayodhya_dawn',
        cropPreset: 'pan_frame_right',
        visualFocus: 'Warm serene sunrise over misty Dandaka forest horizon',
      },
    ],
  },
  {
    storyKey: 'ramayana_mahabharata_hanuman_bhima_link',
    epic: 'connection',
    pillar: 'surprising_connection',
    sourceType: 'vyasa_mahabharata',
    sourceRef: 'Mahabharata, Vana Parva (Ch. 147–151)',
    title: 'Ramayana aur Mahabharata ka Woh Sabse Bada Connection',
    summary: 'Kya aapko pata hai Hanumanji khud Mahabharata ke dauran Bheem se mile the aur Arjun ke rath par baithe the?',
    characters: ['hanuman', 'krishna', 'arjun'],
    defaultHookMood: 'connection',
    defaultTheme: 'kailash_silver',
    hooks: [
      {
        mood: 'connection',
        label: 'Epic Connection',
        spokenLine: 'Ramayana ke sabse bade yoddha Hanumanji... Mahabharata mein Bheem ke ahankar ko todne ek boodhe vaanar ban kar aaye the!',
        onScreenText: 'Ramayana ka hero… MAHABHARATA mein!',
        highlightWords: ['MAHABHARATA', 'hero'],
      },
      {
        mood: 'question',
        label: 'Question Hook',
        spokenLine: 'Arjun ke rath par Hanumanji kyun baithe the? Iske peeche Ramayana ka ek gehra raaz chhupa hai!',
        onScreenText: 'Arjun ke rath par HANUMAN kyun the?',
        highlightWords: ['HANUMAN', 'kyun'],
      },
      {
        mood: 'enthusiastic',
        label: 'Enthusiastic Hook',
        spokenLine: 'Jab 10,000 haathiyon ki taqat rakhne wala Bheem... ek vaanar ki sirf poonch nahi hila saka!',
        onScreenText: 'Bheem ek POONCH tak nahi hila saka!',
        highlightWords: ['POONCH', 'hila'],
      },
    ],
    ctaLoopLine: 'Ramayana aur Mahabharata ke aise aur links jaanne ke liye follow karo MB Rahasya!',
    hashtags: ['#MBRahasya', '#Hanuman', '#KrishnaArjun', '#RamayanaMahabharata', '#Connection'],
    scenes: [
      {
        label: 'Hook',
        role: 'hook',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Ramayana ke sabse bade yoddha Hanumanji... Mahabharata mein Bheem ke ahankar ko todne ek boodhe vaanar ban kar aaye the!',
        onScreenCaption: 'HANUMAN aur BHEEM ki woh anokhi mulakat!',
        captionHighlightWords: ['HANUMAN', 'BHEEM'],
        characters: ['hanuman'],
        shotType: 'hero_portrait',
        cameraMotion: 'zoom_in_punch',
        transition: 'fadeblack',
        moodTheme: 'lanka_obsidian',
        cropPreset: 'closeup_top',
        visualFocus: 'Colossal divine Hanuman silhouetted in fiery golden-orange mist',
      },
      {
        label: 'Bheem Failed',
        role: 'setup',
        hookShift: false,
        durationSec: 10,
        narrationLine: 'Pavanputra Bheem ko apni taqat par bahut ghamand tha. Unhone poora zor laga diya, par boodhe vaanar ki sirf poonch tak ek inch nahi hila sake.',
        onScreenCaption: '10,000 haathiyon ki taqat — POONCH nahi hili!',
        captionHighlightWords: ['POONCH', 'nahi'],
        characters: ['hanuman'],
        shotType: 'action_midshot',
        cameraMotion: 'pan_right',
        transition: 'dissolve',
        moodTheme: 'kailash_silver',
        cropPreset: 'closeup_center',
        visualFocus: 'Powerful mythic aura of Lord Hanuman amidst swirling embers and dusk clouds',
      },
      {
        label: 'The Promise to Arjun',
        role: 'reveal',
        hookShift: true,
        durationSec: 11,
        narrationLine: 'Asli roop dikha kar Hanumanji ne bataya ki woh dono bhai hain — aur wada kiya ki Kurukshetra yuddh mein woh Arjun ke rath ki dhwaja par virajmaan rahenge!',
        onScreenCaption: 'Wada: Arjun ke RATH ki dhwaja par rahenge!',
        captionHighlightWords: ['RATH', 'dhwaja'],
        characters: ['krishna', 'arjun'],
        shotType: 'duo_confrontation',
        cameraMotion: 'slow_push',
        transition: 'fade',
        moodTheme: 'kurukshetra_ember',
        cropPreset: 'full',
        visualFocus: 'Krishna and Arjun on majestic golden Kurukshetra chariot at fiery sunset',
      },
      {
        label: 'CTA',
        role: 'cta',
        hookShift: false,
        durationSec: 8,
        narrationLine: 'Treta Yug aur Dwapar Yug ek hi dhage se jude hain! Follow karo MB Rahasya aise hi epic connections ke liye!',
        onScreenCaption: 'Follow MB Rahasya — Epic Connections',
        captionHighlightWords: ['MB', 'Rahasya'],
        characters: ['hanuman', 'krishna'],
        shotType: 'establishing_wide',
        cameraMotion: 'drift_up',
        transition: 'fade',
        moodTheme: 'kailash_silver',
        cropPreset: 'pan_frame_left',
        visualFocus: 'Mystic twilight connection scene across epic skies',
      },
    ],
  },
  {
    storyKey: 'ravana_three_dreams_lanka_secret',
    epic: 'ramayana',
    pillar: 'ancient_knowledge',
    sourceType: 'regional_folk',
    sourceRef: 'Lanka folklore & Classical Retellings',
    title: 'Ravana ke 3 Adhure Sapne Jo Duniya Badal Dete',
    summary: 'Marte waqt Ravana ne Lakshman ko woh 3 adhure kaam bataye jo agar woh poora kar leta, toh zindagi ke niyam hi badal jate!',
    characters: ['ravana', 'ram', 'lakshman'],
    defaultHookMood: 'twist',
    defaultTheme: 'lanka_obsidian',
    hooks: [
      {
        mood: 'twist',
        label: 'Plot Twist Hook',
        spokenLine: 'Marte waqt Ravana ne Lakshman ko aisi 3 baatein batayi jo insaan ki soch aur zindagi badal sakti hain!',
        onScreenText: 'Ravana ke 3 ADHURE sapne!',
        highlightWords: ['3', 'ADHURE'],
      },
      {
        mood: 'question',
        label: 'Question Hook',
        spokenLine: 'Kya aap jaante hain Shri Ram ne khud Lakshman ko Ravana se gyaan lene kyun bheja tha?',
        onScreenText: 'Ram ne Ravana se GYAAN lene kyun bheja?',
        highlightWords: ['GYAAN', 'Ravana'],
      },
      {
        mood: 'strange',
        label: 'Strange Hook',
        spokenLine: 'Ravana samudra ke paani ko meetha karna chahta tha aur swarg tak seedhi banana chahta tha... par kyun?',
        onScreenText: 'Swarg tak SEEDHI banana chahta tha Ravana!',
        highlightWords: ['SEEDHI', 'Swarg'],
      },
    ],
    ctaLoopLine: 'Ravana ki sabse badi seekh: achhe kaam ko kal par mat taalo. Follow karo MB Rahasya!',
    hashtags: ['#MBRahasya', '#Ravana', '#ShriRam', '#Ramayana', '#AncientWisdom'],
    scenes: [
      {
        label: 'Hook',
        role: 'hook',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Marte waqt Ravana ne Lakshman ko aisi 3 baatein batayi jo insaan ki soch aur zindagi badal sakti hain!',
        onScreenCaption: 'Marte waqt Ravana ka AAKHIRI gyaan!',
        captionHighlightWords: ['AAKHIRI', 'gyaan'],
        characters: ['ravana', 'hanuman'],
        shotType: 'hero_portrait',
        cameraMotion: 'zoom_in_punch',
        transition: 'fadeblack',
        moodTheme: 'lanka_obsidian',
        cropPreset: 'closeup_center',
        visualFocus: 'Volcanic twilight silhouette above Lanka fortress cliffs and glowing smoke',
      },
      {
        label: 'Ram Sent Lakshman',
        role: 'setup',
        hookShift: false,
        durationSec: 10,
        narrationLine: 'Shri Ram jaante the ki Ravana mahaan gyani tha. Isliye unhone Lakshman se kaha — uske sir nahi, pairon ki taraf khade hokar rajneeti aur jeevan ka gyaan lo.',
        onScreenCaption: 'Shri Ram: "Uske PAIRON ki taraf khade hokar gyaan lo"',
        captionHighlightWords: ['PAIRON', 'gyaan'],
        characters: ['ram', 'lakshman'],
        shotType: 'establishing_wide',
        cameraMotion: 'slow_push',
        transition: 'dissolve',
        moodTheme: 'ayodhya_dawn',
        cropPreset: 'full',
        visualFocus: 'Serene noble Lord Ram at golden twilight dusk holding Kodanda bow',
      },
      {
        label: 'The Golden Lesson',
        role: 'reveal',
        hookShift: true,
        durationSec: 11,
        narrationLine: 'Ravana ne kaha — Shubhasya Sheeghram! Achha kaam jitni jaldi ho sake kar lo, aur bura kaam hamesha kal par taalo. Maine theek ulta kiya, isliye aaj yeh din dekh raha hoon.',
        onScreenCaption: 'Ravana ka mantra: "ACHHA kaam kabhi kal par mat taalo!"',
        captionHighlightWords: ['ACHHA', 'kal'],
        characters: ['ram'],
        shotType: 'dramatic_closeup',
        cameraMotion: 'pull_out_reveal',
        transition: 'fade',
        moodTheme: 'lanka_obsidian',
        cropPreset: 'closeup_top',
        visualFocus: 'Dramatic calm gaze of Lord Ram amidst drifting ash and dawn rays',
      },
      {
        label: 'CTA',
        role: 'cta',
        hookShift: false,
        durationSec: 7,
        narrationLine: 'Gyaan jahan se mile le lena chahiye. Follow karo MB Rahasya roz naye gyaan aur rahasyon ke liye!',
        onScreenCaption: 'Follow MB Rahasya — Roz Naya Rahasya',
        captionHighlightWords: ['MB', 'Rahasya'],
        characters: ['ram'],
        shotType: 'establishing_wide',
        cameraMotion: 'drift_up',
        transition: 'fade',
        moodTheme: 'ayodhya_dawn',
        cropPreset: 'pan_frame_left',
        visualFocus: 'Wide golden horizon symbolizing timeless dharma wisdom',
      },
    ],
  },
  {
    storyKey: 'ashwatthama_immortal_curse_secret',
    epic: 'mahabharata',
    pillar: 'mystery',
    sourceType: 'vyasa_mahabharata',
    sourceRef: 'Mahabharata, Sauptika Parva (Ch. 16)',
    title: 'Krishna ne Ashwatthama ko Maut Kyun Nahi Di?',
    summary: 'Sabse bada paap karne ke baad bhi Krishna ne Ashwatthama ko maut ke bajay 3,000 saal akele bhatakne ka shraap kyun diya?',
    characters: ['ashwatthama', 'krishna', 'arjun'],
    defaultHookMood: 'strange',
    defaultTheme: 'lanka_obsidian',
    hooks: [
      {
        mood: 'strange',
        label: 'Strange Hook',
        spokenLine: 'Maut dene ke bajay Krishna ne Ashwatthama ke maathe ki mani nikaal kar use 3,000 saal ka sabse dardnak shraap kyun diya?',
        onScreenText: 'Maut nahi — 3,000 SAAL ka zinda shraap!',
        highlightWords: ['3,000', 'shraap'],
      },
      {
        mood: 'question',
        label: 'Question Hook',
        spokenLine: 'Kya Mahabharata ka sabse shrapit yoddha aaj bhi kisi jungalon ke andhere mein ghoom raha hai?',
        onScreenText: 'Kya ASHWATTHAMA aaj bhi zinda hai?',
        highlightWords: ['ASHWATTHAMA', 'zinda'],
      },
      {
        mood: 'emotional',
        label: 'Emotional Hook',
        spokenLine: 'Uss aakhiri raat jab Pandavon ke sote hue putron ki hatya hui — tab Krishna ne apni saari dayaa chhod di.',
        onScreenText: 'Jab Krishna ne APNI DAYAA chhod di!',
        highlightWords: ['DAYAA', 'chhod'],
      },
    ],
    ctaLoopLine: 'Dharma ki sabse badi seekh — follow karo MB Rahasya aise hi ansune rahasyon ke liye!',
    hashtags: ['#MBRahasya', '#Ashwatthama', '#Krishna', '#Chiranjeevi', '#Mahabharata'],
    scenes: [
      {
        label: 'Hook',
        role: 'hook',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Maut dene ke bajay Krishna ne Ashwatthama ke maathe ki mani nikaal kar use 3,000 saal ka sabse dardnak shraap kyun diya?',
        onScreenCaption: 'Maut nahi — 3,000 saal ka DARDNAK shraap!',
        captionHighlightWords: ['3,000', 'shraap'],
        characters: ['ashwatthama', 'krishna'],
        shotType: 'dramatic_closeup',
        cameraMotion: 'zoom_in_punch',
        transition: 'fadeblack',
        moodTheme: 'lanka_obsidian',
        cropPreset: 'closeup_top',
        visualFocus: 'Storm-lit fierce warrior face framed by glowing crimson ember scar',
      },
      {
        label: 'Confrontation',
        role: 'setup',
        hookShift: false,
        durationSec: 10,
        narrationLine: 'Bina galti ke Arjun ke chhote putron aur Parikshit ke garbh par Brahmashira astra chhod kar Ashwatthama ne manavta ki sabse badi seema tod di thi.',
        onScreenCaption: 'Ashwatthama ne tod di manavta ki SEEMA!',
        captionHighlightWords: ['SEEMA', 'Ashwatthama'],
        characters: ['arjun'],
        shotType: 'action_midshot',
        cameraMotion: 'pan_left',
        transition: 'dissolve',
        moodTheme: 'kurukshetra_ember',
        cropPreset: 'closeup_center',
        visualFocus: 'Arjun angry tense stance holding Gandiva bow amidst fiery ash storm',
      },
      {
        label: 'The Curse',
        role: 'reveal',
        hookShift: true,
        durationSec: 11,
        narrationLine: 'Krishna ne kaha — maut toh tere liye aasaan saza hogi! Tu bina kisi sahare ke, bhookha aur akela, ghor jungalon mein bhatakta rahega jab tak kal nahi badalta.',
        onScreenCaption: 'Krishna ka shraap: "Akela BHATAKTA rahega!"',
        captionHighlightWords: ['BHATAKTA', 'shraap'],
        characters: ['krishna'],
        shotType: 'hero_portrait',
        cameraMotion: 'slow_push',
        transition: 'fade',
        moodTheme: 'dwarka_sapphire',
        cropPreset: 'closeup_center',
        visualFocus: 'Stern righteous gaze of Lord Krishna radiating celestial thunder light',
      },
      {
        label: 'CTA',
        role: 'cta',
        hookShift: false,
        durationSec: 7,
        narrationLine: 'Har karm ka hisaab isi dharti par hota hai. Aise hi rahasyon ke liye follow karo MB Rahasya!',
        onScreenCaption: 'Follow MB Rahasya — Roz Naya Rahasya',
        captionHighlightWords: ['MB', 'Rahasya'],
        characters: ['krishna', 'arjun'],
        shotType: 'establishing_wide',
        cameraMotion: 'drift_up',
        transition: 'fade',
        moodTheme: 'lanka_obsidian',
        cropPreset: 'full',
        visualFocus: 'Wide twilight battlefield drifting into quiet dusk embers',
      },
    ],
  },
  {
    storyKey: 'hanuman_sun_fruit_story_fact',
    epic: 'ramayana',
    pillar: 'hidden_fact',
    sourceType: 'valmiki_ramayana',
    sourceRef: 'Valmiki Ramayana, Kishkindha & Sundara Kanda',
    title: 'Hanumanji ke Naam ka Asli Rahasya — Aap Nahi Jaante!',
    summary: 'Bal Hanuman ka asli naam Hanuman nahi tha! Indra ke Vajra aur suraj ki kahani ne kaise diya unhe yeh naam?',
    characters: ['hanuman', 'surya', 'indra'],
    defaultHookMood: 'question',
    defaultTheme: 'ayodhya_dawn',
    hooks: [
      {
        mood: 'question',
        label: 'Question Hook',
        spokenLine: 'Kya aapko pata hai bachpan mein Hanumanji ka naam Hanuman nahi tha? Unka asli naam sun kar hairan reh jaoge!',
        onScreenText: 'Hanumanji ka ASLI naam kya tha?',
        highlightWords: ['ASLI', 'naam'],
      },
      {
        mood: 'enthusiastic',
        label: 'Enthusiastic Hook',
        spokenLine: 'Ek chhota balak seedha suraj nigalne ud chala — aur ghabra kar Devraj Indra ko Vajra chalana pada!',
        onScreenText: 'SURAJ nigalne ud chale Bal Hanuman!',
        highlightWords: ['SURAJ', 'nigalne'],
      },
      {
        mood: 'twist',
        label: 'Plot Twist Hook',
        spokenLine: 'Ek chot se unhe naam mila Hanuman — aur usi din sabhi devtaon ne unhe woh shaktiyan di jo Ravana se bhi badi thi!',
        onScreenText: 'Ek chot ne diya UNKA NAAM aur shaktiyan!',
        highlightWords: ['NAAM', 'shaktiyan'],
      },
    ],
    ctaLoopLine: 'Jai Bajrangbali comment karein aur aise hi shuddh Valmiki facts ke liye follow karein MB Rahasya!',
    hashtags: ['#MBRahasya', '#Hanuman', '#Bajrangbali', '#ValmikiRamayana', '#HiddenFact'],
    scenes: [
      {
        label: 'Hook',
        role: 'hook',
        hookShift: true,
        durationSec: 9,
        narrationLine: 'Kya aapko pata hai bachpan mein Hanumanji ka naam Hanuman nahi tha? Unka asli naam tha — Maruti!',
        onScreenCaption: 'Bachpan mein unka naam tha — MARUTI!',
        captionHighlightWords: ['MARUTI', 'naam'],
        characters: ['hanuman'],
        shotType: 'hero_portrait',
        cameraMotion: 'zoom_in_punch',
        transition: 'fadeblack',
        moodTheme: 'ayodhya_dawn',
        cropPreset: 'closeup_top',
        visualFocus: 'Radiant Lord Hanuman hovering gloriously against blazing sunrise clouds',
      },
      {
        label: 'Setup',
        role: 'setup',
        hookShift: false,
        durationSec: 11,
        narrationLine: 'Ek subah ugte laal sooraj ko meetha phal samajh kar woh aasmaan mein ud gaye! Jab woh suraj tak pahunche toh ghabra kar Indra ne apna Vajra unki thuddi par de maara.',
        onScreenCaption: 'Indra ke Vajra se unki HANU (thuddi) toot gayi',
        captionHighlightWords: ['HANU', 'Vajra'],
        characters: ['hanuman', 'indra'],
        shotType: 'action_midshot',
        cameraMotion: 'pan_right',
        transition: 'dissolve',
        moodTheme: 'lanka_obsidian',
        cropPreset: 'closeup_center',
        visualFocus: 'Dramatic golden lightning glowing beside towering silhouette of Hanuman',
      },
      {
        label: 'Reveal',
        role: 'reveal',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Sanskrit mein "Hanu" ka matlab hota hai thuddi! Usi din se Maruti kehlaaye "Hanuman", aur Pavan Dev ki naraazgi door karne sabhi devtaon ne unhe asimit vardaan diye.',
        onScreenCaption: '"Hanu" = thuddi! Usi din se kehlaaye HANUMAN',
        captionHighlightWords: ['HANUMAN', 'Hanu'],
        characters: ['hanuman'],
        shotType: 'divine_reveal',
        cameraMotion: 'pull_out_reveal',
        transition: 'fade',
        moodTheme: 'ayodhya_dawn',
        cropPreset: 'full',
        visualFocus: 'Colossal gleaming golden Hanuman radiating calm invincible divine strength',
      },
      {
        label: 'CTA',
        role: 'cta',
        hookShift: false,
        durationSec: 7,
        narrationLine: 'Jai Bajrangbali comment karo aur roz naye facts ke liye follow karo MB Rahasya!',
        onScreenCaption: 'Jai Bajrangbali — Follow MB Rahasya',
        captionHighlightWords: ['MB', 'Rahasya'],
        characters: ['hanuman'],
        shotType: 'establishing_wide',
        cameraMotion: 'drift_up',
        transition: 'fade',
        moodTheme: 'ayodhya_dawn',
        cropPreset: 'pan_frame_left',
        visualFocus: 'Majestic twilight horizon with glowing saffron sky',
      },
    ],
  },
  {
    storyKey: 'vibhishan_golden_lanka_secret',
    epic: 'ramayana',
    pillar: 'hidden_fact',
    sourceType: 'valmiki_ramayana',
    sourceRef: 'Valmiki Ramayana, Yuddha Kanda (Ch. 18)',
    title: 'Vibhishan ko Shri Ram ne Yuddh se Pehle Hi Raja Kyun Banaya?',
    summary: 'Ravana abhi zinda tha aur yuddh shuru bhi nahi hua tha — phir bhi Shri Ram ne samudra kinare Vibhishan ka rajyabhishek kar diya tha!',
    characters: ['ram', 'vibhishan', 'hanuman'],
    defaultHookMood: 'question',
    defaultTheme: 'dandaka_mist',
    hooks: [
      {
        mood: 'question',
        label: 'Question Hook',
        spokenLine: 'Ravana abhi zinda tha aur yuddh shuru bhi nahi hua tha... phir bhi Shri Ram ne Vibhishan ko Lanka ka raja kyun ghoshit kar diya?',
        onScreenText: 'Yuddh se PEHLE hi Vibhishan Raja kaise?',
        highlightWords: ['PEHLE', 'Raja'],
      },
      {
        mood: 'emotional',
        label: 'Emotional Hook',
        spokenLine: 'Har koi Vibhishan ko gadhaar kehta hai... par Shri Ram ne usi ke liye itna bada wada kyun kiya?',
        onScreenText: 'Vibhishan gadhaar tha ya DHARMA-RAKSHAK?',
        highlightWords: ['DHARMA-RAKSHAK', 'Vibhishan'],
      },
      {
        mood: 'twist',
        label: 'Plot Twist Hook',
        spokenLine: 'Shri Ram ne sabse pehle Vibhishan ko woh sach bola tha jo unka leadership level dikhata hai!',
        onScreenText: 'Shri Ram ka MASTERSTROKE samudra kinare!',
        highlightWords: ['MASTERSTROKE', 'Ram'],
      },
    ],
    ctaLoopLine: 'Dharma aur leadership ke aise hi ansune rahasyon ke liye follow karo MB Rahasya!',
    hashtags: ['#MBRahasya', '#Vibhishan', '#ShriRam', '#Ramayana', '#Dharma'],
    scenes: [
      {
        label: 'Hook',
        role: 'hook',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Ravana abhi zinda tha aur yuddh shuru bhi nahi hua tha... phir bhi Shri Ram ne samudra kinare Vibhishan ko Lanka ka raja kyun bana diya?',
        onScreenCaption: 'Yuddh se PEHLE hi Vibhishan ka Rajyabhishek!',
        captionHighlightWords: ['PEHLE', 'Rajyabhishek'],
        characters: ['ram', 'vibhishan'],
        shotType: 'establishing_wide',
        cameraMotion: 'zoom_in_punch',
        transition: 'fadeblack',
        moodTheme: 'dandaka_mist',
        cropPreset: 'full',
        visualFocus: 'Noble Lord Ram standing at dawn ocean mist with radiant quiet authority',
      },
      {
        label: 'Setup',
        role: 'setup',
        hookShift: false,
        durationSec: 10,
        narrationLine: 'Sugreev ko shanka thi ki Vibhishan jasoos ho sakta hai. Par Hanumanji ne samjhaya ki woh dharma ke liye aaya hai, lalch ke liye nahi.',
        onScreenCaption: 'Hanumanji ne diya Vibhishan ka SAATH!',
        captionHighlightWords: ['SAATH', 'Hanumanji'],
        characters: ['hanuman'],
        shotType: 'hero_portrait',
        cameraMotion: 'slow_push',
        transition: 'dissolve',
        moodTheme: 'lanka_obsidian',
        cropPreset: 'closeup_top',
        visualFocus: 'Calm wise expression of Lord Hanuman overlooking turbulent twilight sea',
      },
      {
        label: 'Reveal',
        role: 'reveal',
        hookShift: true,
        durationSec: 10,
        narrationLine: 'Tabhi Shri Ram ne Lakshman se samudra ka jal mangwaya aur kaha — Agar Ravana aaj sharan mein aa bhi jaye, toh bhi maine Vibhishan ko Lanka de di, use main Ayodhya ka raja bana dunga!',
        onScreenCaption: '"Mere liye SHARAN aur DHARMA sabse upar hai!"',
        captionHighlightWords: ['SHARAN', 'DHARMA'],
        characters: ['ram'],
        shotType: 'dramatic_closeup',
        cameraMotion: 'pull_out_reveal',
        transition: 'fade',
        moodTheme: 'ayodhya_dawn',
        cropPreset: 'closeup_center',
        visualFocus: 'Radiant serene portrait of Lord Ram in glowing sunrise light',
      },
      {
        label: 'CTA',
        role: 'cta',
        hookShift: false,
        durationSec: 7,
        narrationLine: 'Aise hi sachche leadership moments ke liye follow karo MB Rahasya!',
        onScreenCaption: 'Follow MB Rahasya — Ramayana Wisdom',
        captionHighlightWords: ['MB', 'Rahasya'],
        characters: ['ram'],
        shotType: 'establishing_wide',
        cameraMotion: 'drift_up',
        transition: 'fade',
        moodTheme: 'dandaka_mist',
        cropPreset: 'pan_frame_right',
        visualFocus: 'Golden forest horizon with calm morning rays',
      },
    ],
  },
];

function buildBlueprintFromSeed(seed: CuratedStorySeed): MBScriptBlueprint {
  const totalSec = seed.scenes.reduce((acc, s) => acc + s.durationSec, 0);
  const roundedDur = totalSec <= 50 ? 45 : totalSec <= 75 ? 60 : totalSec <= 105 ? 90 : 120;

  return {
    title: seed.title,
    epic: seed.epic,
    pillar: seed.pillar,
    sourceType: seed.sourceType,
    sourceRef: seed.sourceRef,
    language: 'hinglish',
    artStyle: 'cinematic_realistic_painting',
    durationSec: roundedDur as 45 | 60 | 90 | 120,
    hookMood: seed.defaultHookMood,
    selectedHookIndex: 0,
    themeId: seed.defaultTheme,
    characters: seed.characters,
    hooks: seed.hooks.map((h, i) => ({
      index: i,
      mood: h.mood,
      label: h.label,
      spokenLine: h.spokenLine,
      onScreenText: h.onScreenText,
      highlightWords: h.highlightWords,
    })),
    ctaLoopLine: seed.ctaLoopLine,
    seoTitle: `${seed.title} | MB Rahasya`,
    seoDescription: `${seed.summary} Source: ${seed.sourceRef}. Follow @mbrahasya for untold Ramayana & Mahabharata mysteries in Hinglish.`,
    hashtags: [...seed.hashtags],
    scenes: seed.scenes.map((s, idx) => ({
      sceneIndex: idx,
      label: s.label,
      role: s.role,
      hookShift: s.hookShift,
      durationSec: s.durationSec,
      narrationLine: s.narrationLine,
      onScreenCaption: s.onScreenCaption,
      captionHighlightWords: s.captionHighlightWords,
      characters: s.characters,
      shotType: s.shotType,
      cameraMotion: s.cameraMotion,
      transition: s.transition,
      moodTheme: s.moodTheme || seed.defaultTheme,
      cropPreset: s.cropPreset,
      imageAssetKey: '',
      imagePrompt: `${s.visualFocus}. ${buildCharacterStyleLock(s.characters)}`,
    })),
    generator: 'curated_vault',
  };
}

export async function seedMbRahasyaStories(db: AppDb): Promise<{ seededCount: number }> {
  let seededCount = 0;
  for (const seed of CURATED_MB_STORIES) {
    const existing = await db.get<{ id: number }>(
      `SELECT id FROM mb_stories WHERE story_key = ? LIMIT 1`,
      seed.storyKey
    );
    if (existing) continue;
    const blueprint = buildBlueprintFromSeed(seed);
    await db.run(
      `INSERT INTO mb_stories (
         story_key, epic, pillar, source_type, source_ref,
         title, summary, characters_json, default_hook_mood, default_theme,
         script_json, status
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?::jsonb, ?, ?, ?::jsonb, 'ready')
       ON CONFLICT (story_key) DO NOTHING`,
      seed.storyKey,
      seed.epic,
      seed.pillar,
      seed.sourceType,
      seed.sourceRef,
      seed.title,
      seed.summary,
      JSON.stringify(seed.characters),
      seed.defaultHookMood,
      seed.defaultTheme,
      JSON.stringify(blueprint)
    );
    seededCount += 1;
  }
  return { seededCount };
}

/**
 * Rebrands the existing single `brand_rashifal` row to MB Rahasya once (idempotent).
 * Respects any future user edits made in Brand Settings.
 */
export async function ensureMbRahasyaRebrand(db: AppDb): Promise<void> {
  const marker = await db.get<{ value: string }>(
    `SELECT value FROM app_settings WHERE key = 'mb_rahasya_rebrand_v1' LIMIT 1`
  );
  if (marker) return;

  await db.run(
    `UPDATE brand_groups
     SET name = ?,
         brand_wordmark = ?,
         handle_label = ?,
         website_label = ?,
         cta_tagline = ?,
         cta_subscribe_label = ?,
         cta_subscribe_sub = ?,
         hashtag_base = ?,
         notes = ?,
         voice_provider = 'edge_neural_madhur',
         updated_at = NOW()
     WHERE group_key = 'brand_rashifal' OR LOWER(name) = 'rashifal'`,
    MB_BRAND_DEFAULTS.name,
    MB_BRAND_DEFAULTS.wordmark,
    MB_BRAND_DEFAULTS.handle,
    MB_BRAND_DEFAULTS.website,
    MB_BRAND_DEFAULTS.tagline,
    MB_BRAND_DEFAULTS.ctaSubscribeLabel,
    MB_BRAND_DEFAULTS.ctaSubscribeSub,
    MB_BRAND_DEFAULTS.hashtags.slice(0, 3).join(' '),
    'MB Rahasya — Hidden facts, untold stories & mysteries from Ramayana and Mahabharata (Hinglish short videos).'
  );

  await db.run(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES ('mb_rahasya_rebrand_v1', ?, NOW())
     ON CONFLICT(key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    JSON.stringify({ rebrandedAt: new Date().toISOString(), brand: MB_BRAND_DEFAULTS.name })
  );
}

/**
 * Removes ALL astrology, Rashifal, Panchang, and Numerology data from the database
 * and replaces designs & hooks exclusively with MB Rahasya (Ramayana, Mahabharata & Epic Connection).
 */
export async function purgeAstrologyAndSeedMbRahasya(db: AppDb): Promise<{
  brandId: number;
  designsSeeded: number;
  hooksSeeded: number;
}> {
  // 1. Delete ALL non-MB-Rahasya / astrology records across content & media tables
  await db.exec(`
    DELETE FROM phrase_history;
    DELETE FROM prediction_history;
    DELETE FROM daily_astronomy;
    DELETE FROM daily_content;
    DELETE FROM content_versions;
    DELETE FROM knowledge_entries;
    DELETE FROM category_designs;
    DELETE FROM brand_designs WHERE template_id NOT LIKE 'mb_%';
    DELETE FROM phrases WHERE phrase_key NOT LIKE 'MB_%';
    DELETE FROM social_publish_queue
      WHERE LOWER(COALESCE(content_type, '')) IN ('rashifal', 'panchang', 'numerology', 'astrology')
         OR LOWER(COALESCE(title, '')) LIKE '%rashifal%'
         OR LOWER(COALESCE(title, '')) LIKE '%panchang%'
         OR LOWER(COALESCE(title, '')) LIKE '%numerology%';
    DELETE FROM image_carousels WHERE deck_key NOT LIKE 'mb_%';
    DELETE FROM render_jobs WHERE job_id NOT LIKE 'mb_%' AND job_type != 'mb_rahasya_video';
  `);

  // 2. Ensure single brand_groups row is strictly MB Rahasya (zero Rashifal / astrology)
  let brandRow = await db.get<{ id: number }>(
    `SELECT id FROM brand_groups ORDER BY id ASC LIMIT 1`
  );
  if (!brandRow) {
    const inserted = await db.get<{ id: number }>(
      `INSERT INTO brand_groups (
         group_key, name, language_scope, content_types_json, sign_mode, video_format,
         voice_provider, include_videos, include_carousels, include_images, is_enabled,
         notes, auto_generate_enabled, auto_post_enabled,
         brand_wordmark, handle_label, website_label, cta_tagline, cta_subscribe_label,
         cta_subscribe_sub, hashtag_base, rotation_pool, rotation_lord_key,
         avoid_same_day_repeats, avoid_prev_day_streak
       ) VALUES (
         'brand_mb_rahasya', 'MB Rahasya', 'en', '["mahabharata","ramayana","connection"]', 'none', 'vertical',
         'edge_neural_madhur', TRUE, TRUE, TRUE, TRUE,
         'MB Rahasya — Hidden facts, untold stories & mysteries from Ramayana, Mahabharata & Epic Connections.', FALSE, FALSE,
         'MB RAHASYA', '@mbrahasya', 'mbrahasya.com', 'Ramayana & Mahabharata ke Ansune Rahasya', 'FOLLOW',
         'Roz Naya Rahasya', '#MBRahasya #Mahabharata #Ramayana', 'all', 'all', TRUE, TRUE
       )
       RETURNING id`
    );
    brandRow = { id: Number(inserted!.id) };
  }
  const brandId = Number(brandRow.id);

  // Clean obsolete brand groups if more than 1 exist
  await db.run(`DELETE FROM brand_groups WHERE id != ?`, brandId);

  // Clear old astrology category links before deleting astrology categories
  await db.run(`UPDATE brand_groups SET category_id = NULL WHERE id = ?`, brandId);
  await db.run(
    `DELETE FROM content_categories WHERE slug IN ('rashifal', 'panchang', 'numerology', 'dosh_upay', 'vastu', 'palmistry')`
  );

  // Seed MB Rahasya categories
  const epicCategories = [
    ['mahabharata', 'Mahabharata', 'knowledge', 'Untold stories, hidden facts & Kurukshetra mysteries from Vyasa Mahabharata.'],
    ['ramayana', 'Ramayana', 'knowledge', 'Lesser-known secrets, forgotten heroes & wisdom from Valmiki Ramayana.'],
    ['connection', 'Epic Connection', 'knowledge', 'Surprising links connecting Treta Yug (Ramayana) and Dwapar Yug (Mahabharata).'],
  ] as const;
  for (const [slug, name, source, desc] of epicCategories) {
    await db.run(
      `INSERT INTO content_categories (slug, name, content_source, description, is_active)
       VALUES (?, ?, ?, ?, TRUE)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, content_source = EXCLUDED.content_source, description = EXCLUDED.description, is_active = TRUE`,
      slug,
      name,
      source,
      desc
    );
  }
  const primaryCat = await db.get<{ id: number }>(
    `SELECT id FROM content_categories WHERE slug = 'mahabharata' LIMIT 1`
  );
  if (primaryCat) {
    await db.run(
      `UPDATE content_categories SET assigned_brand_id = ? WHERE slug = 'mahabharata'`,
      brandId
    );
  }

  // Update brand_groups metadata cleanly to MB Rahasya
  await db.run(
    `UPDATE brand_groups
     SET group_key = 'brand_mb_rahasya',
         name = ?,
         language_scope = 'en',
         content_types_json = '["mahabharata","ramayana","connection"]'::jsonb,
         sign_mode = 'none',
         category_id = ?,
         brand_wordmark = ?,
         handle_label = ?,
         website_label = ?,
         cta_tagline = ?,
         cta_subscribe_label = ?,
         cta_subscribe_sub = ?,
         hashtag_base = ?,
         notes = 'MB Rahasya — Ramayana, Mahabharata & Epic Connection short videos, carousels, hooks & scripts (Hinglish).',
         voice_provider = 'edge_neural_madhur',
         updated_at = NOW()
     WHERE id = ?`,
    MB_BRAND_DEFAULTS.name,
    primaryCat?.id ?? null,
    MB_BRAND_DEFAULTS.wordmark,
    MB_BRAND_DEFAULTS.handle,
    MB_BRAND_DEFAULTS.website,
    MB_BRAND_DEFAULTS.tagline,
    MB_BRAND_DEFAULTS.ctaSubscribeLabel,
    MB_BRAND_DEFAULTS.ctaSubscribeSub,
    MB_BRAND_DEFAULTS.hashtags.slice(0, 3).join(' '),
    brandId
  );

  // 3. Seed 36 Brand-New MB Rahasya Designs into brand_designs
  let designsSeeded = 0;
  for (const d of MB_DESIGN_CATALOG) {
    await db.run(
      `INSERT INTO brand_designs (
         design_key, brand_group_id, template_id, display_name, deity_key, is_light_theme, is_active
       ) VALUES (?, ?, ?, ?, ?, ?, TRUE)
       ON CONFLICT (design_key) DO UPDATE
       SET brand_group_id = EXCLUDED.brand_group_id,
           display_name = EXCLUDED.display_name,
           deity_key = EXCLUDED.deity_key,
           is_light_theme = EXCLUDED.is_light_theme,
           is_active = TRUE,
           updated_at = NOW()`,
      d.designKey,
      brandId,
      d.templateId,
      d.displayName,
      d.epic,
      d.isLightTheme
    );
    designsSeeded += 1;
  }

  // 4. Seed 60 Brand-New MB Rahasya Hinglish Viral Hooks into phrases
  let hooksSeeded = 0;
  for (const h of MB_HOOK_CATALOG) {
    const sentiment =
      h.mood === 'strange'
        ? 'cautious'
        : h.mood === 'question' || h.mood === 'twist'
          ? 'neutral'
          : 'positive';
    await db.run(
      `INSERT INTO phrases (
         phrase_key, language, category, sentiment, text, tags, cooldown_days, is_active,
         brand_group_id, brand_category_id
       ) VALUES (?, 'en', ?, ?, ?, ?::jsonb, 14, TRUE, ?, ?)
       ON CONFLICT (phrase_key) DO UPDATE
       SET category = EXCLUDED.category,
           sentiment = EXCLUDED.sentiment,
           text = EXCLUDED.text,
           tags = EXCLUDED.tags,
           is_active = TRUE,
           brand_group_id = EXCLUDED.brand_group_id,
           brand_category_id = EXCLUDED.brand_category_id`,
      h.phraseKey,
      `mb_hook_${h.mood}`,
      sentiment,
      h.text,
      JSON.stringify([h.epic, h.mood, 'mb_rahasya', 'hinglish']),
      brandId,
      primaryCat?.id ?? null
    );
    hooksSeeded += 1;
  }

  // 5. Update app_settings brand defaults away from Dashamarg/Astrology
  await db.run(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES ('brand', ?::jsonb, NOW())
     ON CONFLICT(key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    JSON.stringify({
      name: MB_BRAND_DEFAULTS.name,
      website: `https://${MB_BRAND_DEFAULTS.website}`,
      tagline: MB_BRAND_DEFAULTS.tagline,
      defaultLanguage: 'en',
      logoAssetId: null,
      watermarkEnabled: false,
      watermarkPosition: 'top_right',
      watermarkOpacity: 0.85,
      watermarkScale: 'medium',
      frameStyle: 'cinematic_painting',
    })
  );

  await db.run(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES ('mb_rahasya_astrology_purged_v1', ?, NOW())
     ON CONFLICT(key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    JSON.stringify({
      purgedAt: new Date().toISOString(),
      brand: MB_BRAND_DEFAULTS.name,
      designsSeeded,
      hooksSeeded,
    })
  );

  return { brandId, designsSeeded, hooksSeeded };
}

