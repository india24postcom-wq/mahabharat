import type { MBEpic, MBHookMood, MBMoodThemeId } from './mbRahasyaTypes';

export type MBDesignLayoutStyle =
  | 'full_bleed_cinematic'
  | 'portrait_focus'
  | 'hook_punch_poster'
  | 'relic_macro'
  | 'duo_clash'
  | 'scroll_archive';

export interface MBDesignTemplate {
  designKey: string;
  templateId: string;
  displayName: string;
  epic: MBEpic;
  themeId: MBMoodThemeId;
  layoutStyle: MBDesignLayoutStyle;
  preferredCharacters: string[];
  description: string;
  isLightTheme: boolean;
}

export interface MBHookSeedItem {
  phraseKey: string;
  epic: MBEpic;
  mood: MBHookMood;
  language: 'en'; // Roman Hinglish uses Latin script cleanly
  text: string;
}

const LAYOUT_SPECS: Array<{ id: MBDesignLayoutStyle; label: string; desc: string }> = [
  { id: 'full_bleed_cinematic', label: 'Cinematic Epic', desc: 'Full-bleed oil painting with golden caption strip' },
  { id: 'portrait_focus', label: 'Hero Portrait', desc: 'Tight dramatic character close-up with dark lower third' },
  { id: 'hook_punch_poster', label: 'Hook Punch Poster', desc: 'Bold upper-highlight viral cover frame for Reels/Shorts' },
  { id: 'relic_macro', label: 'Weapon & Relic', desc: 'Macro focus on divine bow, chakra, kavach, or gada' },
  { id: 'duo_clash', label: 'Duo Showdown', desc: 'Confrontation framing spotlighting two central heroes' },
  { id: 'scroll_archive', label: 'Sacred Scroll', desc: 'Museum archive framing with text-source credit strip' },
];

const EPIC_THEME_PAIRS: Array<{
  epic: MBEpic;
  themeId: MBMoodThemeId;
  namePrefix: string;
  characters: string[];
  isLight: boolean;
}> = [
  {
    epic: 'mahabharata',
    themeId: 'kurukshetra_ember',
    namePrefix: 'Kurukshetra Ember',
    characters: ['krishna', 'arjun', 'karna'],
    isLight: false,
  },
  {
    epic: 'mahabharata',
    themeId: 'dwarka_sapphire',
    namePrefix: 'Dwarka Sapphire',
    characters: ['krishna', 'arjun', 'barbarika'],
    isLight: false,
  },
  {
    epic: 'ramayana',
    themeId: 'ayodhya_dawn',
    namePrefix: 'Ayodhya Dawn',
    characters: ['ram', 'urmila', 'lakshman'],
    isLight: true,
  },
  {
    epic: 'ramayana',
    themeId: 'dandaka_mist',
    namePrefix: 'Dandaka Mist',
    characters: ['ram', 'sita', 'lakshman', 'vibhishan'],
    isLight: false,
  },
  {
    epic: 'connection',
    themeId: 'lanka_obsidian',
    namePrefix: 'Lanka Obsidian',
    characters: ['hanuman', 'ravana', 'karna'],
    isLight: false,
  },
  {
    epic: 'connection',
    themeId: 'kailash_silver',
    namePrefix: 'Kailash Silver',
    characters: ['hanuman', 'krishna', 'arjun'],
    isLight: false,
  },
];

export const MB_DESIGN_CATALOG: MBDesignTemplate[] = EPIC_THEME_PAIRS.flatMap((pair) =>
  LAYOUT_SPECS.map((layout) => {
    const templateId = `mb_${pair.themeId}_${layout.id}`;
    return {
      designKey: `mb_design:${templateId}`,
      templateId,
      displayName: `${pair.namePrefix} — ${layout.label}`,
      epic: pair.epic,
      themeId: pair.themeId,
      layoutStyle: layout.id,
      preferredCharacters: pair.characters,
      description: layout.desc,
      isLightTheme: pair.isLight,
    };
  })
);

export const MB_HOOK_CATALOG: MBHookSeedItem[] = [
  // ---- QUESTION HOOKS (10) ----
  { phraseKey: 'MB_Q_01', epic: 'mahabharata', mood: 'question', language: 'en', text: 'Yuddh jeetne ke baad Krishna ne Arjun ko rath se pehle kyun utara?' },
  { phraseKey: 'MB_Q_02', epic: 'mahabharata', mood: 'question', language: 'en', text: 'Kya Krishna ne jaan-bujh kar Karna ka kavach yuddh se pehle mangwaya tha?' },
  { phraseKey: 'MB_Q_03', epic: 'mahabharata', mood: 'question', language: 'en', text: 'Sirf 3 baan mein poora yuddh khatam! Phir Krishna ne Barbarika ko kyun roka?' },
  { phraseKey: 'MB_Q_04', epic: 'mahabharata', mood: 'question', language: 'en', text: '14ve din dopahar mein achanak raat kaise ho gayi thi? Sudarshan Chakra ya Yoga-Maya?' },
  { phraseKey: 'MB_Q_05', epic: 'ramayana', mood: 'question', language: 'en', text: 'Ravana zinda tha, phir bhi Shri Ram ne Vibhishan ko Lanka ka raja pehle kyun banaya?' },
  { phraseKey: 'MB_Q_06', epic: 'ramayana', mood: 'question', language: 'en', text: 'Kya aapko pata hai bachpan mein Hanumanji ka asli naam Hanuman nahi tha?' },
  { phraseKey: 'MB_Q_07', epic: 'ramayana', mood: 'question', language: 'en', text: 'Lakshman 14 saal tak bina soye kaise reh sake? Iske peeche kiska tyag tha?' },
  { phraseKey: 'MB_Q_08', epic: 'ramayana', mood: 'question', language: 'en', text: 'Shri Ram ne khud Lakshman ko Ravana se gyaan lene kyun bheja tha?' },
  { phraseKey: 'MB_Q_09', epic: 'connection', mood: 'question', language: 'en', text: 'Ramayana ke sabse bade yoddha Hanumanji Mahabharata mein Arjun ke rath par kyun baithe?' },
  { phraseKey: 'MB_Q_10', epic: 'mahabharata', mood: 'question', language: 'en', text: 'Ashwatthama ko maut dene ke bajay Krishna ne 3,000 saal ka shraap kyun diya?' },

  // ---- EMOTIONAL HOOKS (10) ----
  { phraseKey: 'MB_E_01', epic: 'mahabharata', mood: 'emotional', language: 'en', text: 'Karna ko pata tha kavach dene se maut pakki hai... phir bhi usne apni chhaati cheer di.' },
  { phraseKey: 'MB_E_02', epic: 'ramayana', mood: 'emotional', language: 'en', text: 'Jisne 14 saal Lakshman ke hisse ki neend apne upar le li, itihas ne use hi bhula diya.' },
  { phraseKey: 'MB_E_03', epic: 'mahabharata', mood: 'emotional', language: 'en', text: 'Uss aakhiri shaam Arjun ko laga tha woh jeet gaye... par Krishna ki khamoshi ne sab keh diya.' },
  { phraseKey: 'MB_E_04', epic: 'mahabharata', mood: 'emotional', language: 'en', text: 'Barbarika ne apna sar daan kar diya — aur usi balidaan ne unhe banaya Khatu Shyam.' },
  { phraseKey: 'MB_E_05', epic: 'mahabharata', mood: 'emotional', language: 'en', text: 'Kunti ne Karna ko gale lagaya, par jab tak bahut der ho chuki thi.' },
  { phraseKey: 'MB_E_06', epic: 'ramayana', mood: 'emotional', language: 'en', text: 'Shabri ne chakhe hue ber diye... aur Shri Ram ne unme bhakti ka sabse meetha swad dekha.' },
  { phraseKey: 'MB_E_07', epic: 'mahabharata', mood: 'emotional', language: 'en', text: 'Abhimanyu akele 7 maharathiyon se lada — aur chakravyuha ka darwaza hamesha ke liye band raha.' },
  { phraseKey: 'MB_E_08', epic: 'ramayana', mood: 'emotional', language: 'en', text: 'Jatayu jaanta tha woh Ravana se nahi jeet sakta, phir bhi aakhiri saans tak lada.' },
  { phraseKey: 'MB_E_09', epic: 'ramayana', mood: 'emotional', language: 'en', text: 'Jab Shri Ram ne apni anguthi paatal mein gira di, tab Hanumanji ko sabse bada sach mila.' },
  { phraseKey: 'MB_E_10', epic: 'mahabharata', mood: 'emotional', language: 'en', text: 'Uss raat Krishna ne apni saari dayaa chhod di — jab Pandavon ke sote putre maare gaye.' },

  // ---- STRANGE HOOKS (10) ----
  { phraseKey: 'MB_S_01', epic: 'mahabharata', mood: 'strange', language: 'en', text: 'Ek kata hua sir... jisne pahad par baith kar 18 din tak poora Mahabharat dekha!' },
  { phraseKey: 'MB_S_02', epic: 'mahabharata', mood: 'strange', language: 'en', text: '18 din tak jo rath divya astron se nahi toota... bina chhue ek second mein rakh ho gaya!' },
  { phraseKey: 'MB_S_03', epic: 'ramayana', mood: 'strange', language: 'en', text: 'Paatal lok mein Hanumanji ko Shri Ram ki ek nahi, hazaaron bilkul ek jaisi anguthiyan mili!' },
  { phraseKey: 'MB_S_04', epic: 'mahabharata', mood: 'strange', language: 'en', text: 'Arjun ne mitti ke shivling par phool chadhaye... aur woh ek shikari ke sar par dikhayi diye!' },
  { phraseKey: 'MB_S_05', epic: 'mahabharata', mood: 'strange', language: 'en', text: 'Kya Mahabharata ka sabse shrapit yoddha Ashwatthama aaj bhi jungalon mein bhatak raha hai?' },
  { phraseKey: 'MB_S_06', epic: 'ramayana', mood: 'strange', language: 'en', text: 'Ravana samudra ke paani ko meetha aur swarg tak seedhi banana chahta tha!' },
  { phraseKey: 'MB_S_07', epic: 'mahabharata', mood: 'strange', language: 'en', text: 'Sanjay ne Kurukshetra se meelon door baith kar live commentary kaise di thi?' },
  { phraseKey: 'MB_S_08', epic: 'ramayana', mood: 'strange', language: 'en', text: 'Pushpak Vimana mein chahe jitne log baith jayein, ek seat hamesha khaali rehti thi!' },
  { phraseKey: 'MB_S_09', epic: 'connection', mood: 'strange', language: 'en', text: 'Kya Ramayana sirf ek baar hui thi? Vaasuki ne waqt ka sabse hairatangez raaz bataya!' },
  { phraseKey: 'MB_S_10', epic: 'mahabharata', mood: 'strange', language: 'en', text: 'Bhishma Pitamah 58 din tak baanon ki sej par zinda rahe — uttarayan ki prateeksha mein!' },

  // ---- ENTHUSIASTIC HOOKS (10) ----
  { phraseKey: 'MB_EN_01', epic: 'mahabharata', mood: 'enthusiastic', language: 'en', text: 'Arjun ne aisa baan chalaya tha jise dekh kar Devta bhi hil gaye!' },
  { phraseKey: 'MB_EN_02', epic: 'ramayana', mood: 'enthusiastic', language: 'en', text: 'Ek chhota balak seedha suraj ko meetha phal samajh kar nigalne ud chala!' },
  { phraseKey: 'MB_EN_03', epic: 'connection', mood: 'enthusiastic', language: 'en', text: '10,000 haathiyon ki taqat wala Bheem... ek boodhe vaanar ki poonch nahi hila saka!' },
  { phraseKey: 'MB_EN_04', epic: 'mahabharata', mood: 'enthusiastic', language: 'en', text: 'Krishna ki woh sabse tezz chaal jisme poori Kaurav sena jaal mein phans gayi!' },
  { phraseKey: 'MB_EN_05', epic: 'ramayana', mood: 'enthusiastic', language: 'en', text: 'Hanumanji ne Lanka jalayi nahi... unhone ahankar ki sone ki deewarein pighla di thi!' },
  { phraseKey: 'MB_EN_06', epic: 'mahabharata', mood: 'enthusiastic', language: 'en', text: 'Jab Gandiva dhanush aur Vijaya dhanush ek saath takraye — dharti kaamp uthi thi!' },
  { phraseKey: 'MB_EN_07', epic: 'ramayana', mood: 'enthusiastic', language: 'en', text: 'Shri Ram ke Kodanda baan ki awaaz ne poori Lanka mein bhukamp la diya tha!' },
  { phraseKey: 'MB_EN_08', epic: 'mahabharata', mood: 'enthusiastic', language: 'en', text: 'Ek hi raat mein Ghatotkacha ne Kaurav sena mein aisa toofan machaya ki Karna ko Vasavi Shakti chalani padi!' },
  { phraseKey: 'MB_EN_09', epic: 'ramayana', mood: 'enthusiastic', language: 'en', text: 'Poora Dronagiri parvat utha kar laane wale Hanumanji ki shakti ka raaz!' },
  { phraseKey: 'MB_EN_10', epic: 'mahabharata', mood: 'enthusiastic', language: 'en', text: 'Jab Krishna ne kaha: Partha, sooraj abhi dooba nahi hai — agla pal itihas ban gaya!' },

  // ---- PLOT TWIST HOOKS (10) ----
  { phraseKey: 'MB_T_01', epic: 'mahabharata', mood: 'twist', language: 'en', text: 'Aapne suna hoga Krishna ne Chakra se suraj chhupaya... par asli Vyasa Mahabharata kuch aur kehti hai!' },
  { phraseKey: 'MB_T_02', epic: 'ramayana', mood: 'twist', language: 'en', text: 'Aapko lagta hai Ravana sirf ahankari tha? Marte waqt uski 3 baatein sun kar soch badal jayegi!' },
  { phraseKey: 'MB_T_03', epic: 'mahabharata', mood: 'twist', language: 'en', text: 'Arjun ne yuddh apni taqat se nahi jeeta tha — Krishna ne khud us raaz se parda uthaya!' },
  { phraseKey: 'MB_T_04', epic: 'ramayana', mood: 'twist', language: 'en', text: 'Vibhishan gadhaar nahi tha — Shri Ram ne samudra kinare uska masterstroke samjhaya!' },
  { phraseKey: 'MB_T_05', epic: 'mahabharata', mood: 'twist', language: 'en', text: 'Kavach ke badle Indra ko aisa vardaan dena pada jisne Krishna ki chinta badha di!' },
  { phraseKey: 'MB_T_06', epic: 'ramayana', mood: 'twist', language: 'en', text: 'Ramayana ki sabse kam charcha hone wali veerangana ne hi Lanka yuddh ki chaabi di thi!' },
  { phraseKey: 'MB_T_07', epic: 'mahabharata', mood: 'twist', language: 'en', text: 'Barbarika ne bataya — Mahabharat mein na Arjun jeeta, na Bheem... phir jeeta kaun?' },
  { phraseKey: 'MB_T_08', epic: 'mahabharata', mood: 'twist', language: 'en', text: 'Duryodhana ka sacha dost kaun tha? Karna nahi, ek chhupa hua naam aapko chaunka dega!' },
  { phraseKey: 'MB_T_09', epic: 'ramayana', mood: 'twist', language: 'en', text: 'Sita Swayamvar ka dhanush tootna ittefaq nahi tha — iske peeche ek purani bhavishyavani thi!' },
  { phraseKey: 'MB_T_10', epic: 'mahabharata', mood: 'twist', language: 'en', text: 'Shakuni ne sirf Pandavon ko nahi, poore Hastinapur ko barbaad karne ki kasam khayi thi!' },

  // ---- EPIC CONNECTION HOOKS (10) ----
  { phraseKey: 'MB_C_01', epic: 'connection', mood: 'connection', language: 'en', text: 'Treta Yug ke ek shraap ka hisaab... Dwapar Yug ke Kurukshetra mein poora hua!' },
  { phraseKey: 'MB_C_02', epic: 'connection', mood: 'connection', language: 'en', text: 'Ramayana ke Hanuman aur Mahabharata ke Bheem — jab do bhaiyon ki taqat takrayi!' },
  { phraseKey: 'MB_C_03', epic: 'connection', mood: 'connection', language: 'en', text: 'Vali ko chhup kar maarne ka karm... Shri Krishna ke roop mein kaise wapas aaya?' },
  { phraseKey: 'MB_C_04', epic: 'connection', mood: 'connection', language: 'en', text: 'Jambavan jo Ramayana mein Shri Ram ke saath the, Mahabharata mein Krishna se kaise bhide?' },
  { phraseKey: 'MB_C_05', epic: 'connection', mood: 'connection', language: 'en', text: 'Parashuram ne Ram se dhanush toote dekha, aur Mahabharata mein Karna ke guru bhi wahi bane!' },
  { phraseKey: 'MB_C_06', epic: 'connection', mood: 'connection', language: 'en', text: 'Dwapar Yug mein Arjun ke rath par baith kar Hanumanji ne Treta Yug ka wada nibhaya!' },
  { phraseKey: 'MB_C_07', epic: 'connection', mood: 'connection', language: 'en', text: 'Lakshman aur Balarama — dono Sheshnag ke avtaar, dono ki soch bilkul ek jaisi!' },
  { phraseKey: 'MB_C_08', epic: 'connection', mood: 'connection', language: 'en', text: 'Har yug mein time loop chalta hai — Hanumanji aur Vaasuki ki rahasyamayi mulaqat!' },
  { phraseKey: 'MB_C_09', epic: 'connection', mood: 'connection', language: 'en', text: 'Jitna gehra Ramayana ka dharma hai, utna hi tez Mahabharata ka ranneeti-rahasya!' },
  { phraseKey: 'MB_C_10', epic: 'connection', mood: 'connection', language: 'en', text: 'Ravana ke shraap aur Krishna ke Sudarshan mein ek chhupa hua cosmic connection!' },
];
