export interface GeneratedBrandHookRow {
  phrase_key: string;
  language: 'hi' | 'en';
  category: 'reel_hook_3rashi' | 'hook';
  sentiment: 'positive' | 'neutral' | 'cautious';
  text: string;
  tags: string[];
  cooldown_days: number;
  brandSlug: 'rashifal';
}

interface PillarSpec {
  tag: string;
  sentiment: 'positive' | 'neutral' | 'cautious';
  leadins: string[]; // 10 varied openings
  cores: string[];   // 3 varied topic statements (10 * 3 = 30 unique per pillar)
}

function expandPillars(
  brandSlug: 'rashifal',
  keyPrefix: string,
  language: 'hi' | 'en',
  category: 'reel_hook_3rashi' | 'hook',
  cooldownDays: number,
  baseTags: string[],
  pillars: PillarSpec[]
): GeneratedBrandHookRow[] {
  const rows: GeneratedBrandHookRow[] = [];
  let seq = 1;
  for (const pillar of pillars) {
    for (let li = 0; li < pillar.leadins.length; li++) {
      for (let ci = 0; ci < pillar.cores.length; ci++) {
        // Rotate combination order smoothly so consecutive IDs feel completely varied
        const lead = pillar.leadins[(li + ci) % pillar.leadins.length];
        const core = pillar.cores[ci];
        const text = `${lead} ${core}`.replace(/\s+/g, ' ').trim();
        const phrase_key = `${keyPrefix}_${language.toUpperCase()}_${String(seq).padStart(3, '0')}`;
        rows.push({
          phrase_key,
          language,
          category,
          sentiment: pillar.sentiment,
          text,
          tags: Array.from(new Set([...baseTags, pillar.tag])),
          cooldown_days: cooldownDays,
          brandSlug,
        });
        seq += 1;
      }
    }
  }
  return rows;
}

// ============================================================================
// 1. RASHIFAL (300 HI + 300 EN = 600 hooks, category: reel_hook_3rashi)
//    Placeholders: {SIGNS}, {VARA}, {TOP_SIGN}, {CHANDRA_RASHI}, {NAKSHATRA}, {TITHI}
// ============================================================================

const RASHIFAL_EN_PILLARS: PillarSpec[] = [
  {
    tag: 'career', sentiment: 'positive',
    leadins: [
      'Career alert for {SIGNS}!',
      '{VARA} brings workplace momentum to {SIGNS}:',
      'Watch {TOP_SIGN} shine at work among {SIGNS} —',
      'Moon in {CHANDRA_RASHI} shifts career focus for {SIGNS}:',
      'Under {NAKSHATRA}, professionals of {SIGNS} should note:',
      'Big office signal for {SIGNS} this {TITHI}:',
      'Ready for a breakthrough, {SIGNS}?',
      'Stop scrolling {SIGNS} — your {VARA} work chart speaks:',
      'Promising shift ahead for {SIGNS}:',
      '{TOP_SIGN} tops today’s ambition chart for {SIGNS}:',
    ],
    cores: [
      'recognition arrives faster when you lead key meetings calmly.',
      'pending proposals gain traction if you follow up before evening.',
      'clear communication turns a routine task into a career win.',
    ],
  },
  {
    tag: 'wealth', sentiment: 'positive',
    leadins: [
      'Money radar for {SIGNS}!',
      'This {VARA} highlights gains for {SIGNS}:',
      '{TOP_SIGN} leads today’s wealth flow for {SIGNS} —',
      'Under {NAKSHATRA}, finances shift for {SIGNS}:',
      'Cash-flow check for {SIGNS} on {TITHI}:',
      'Smart money window opens for {SIGNS}:',
      'Hear this financial cue, {SIGNS}:',
      'Moon in {CHANDRA_RASHI} activates income for {SIGNS}:',
      'Watch your balance sheet, {SIGNS}:',
      'Strong abundance pulse for {SIGNS} today:',
    ],
    cores: [
      'disciplined budgeting helps lock in unexpected rewards.',
      'delayed payments or fresh leads move forward more smoothly.',
      'reviewing long-term savings beats chasing quick impulse buys.',
    ],
  },
  {
    tag: 'love', sentiment: 'positive',
    leadins: [
      'Heart check for {SIGNS}!',
      '{VARA} softens emotions across {SIGNS}:',
      'Under {NAKSHATRA}, relationships glow for {SIGNS}:',
      '{TOP_SIGN} attracts extra warmth among {SIGNS} —',
      'Moon in {CHANDRA_RASHI} tunes harmony for {SIGNS}:',
      'A gentle relationship cue for {SIGNS} this {TITHI}:',
      'Save this love note, {SIGNS}:',
      'Honest feelings matter for {SIGNS} right now:',
      'Sweet cosmic chemistry touches {SIGNS}:',
      'Pause and read your {VARA} love signal, {SIGNS}:',
    ],
    cores: [
      'one sincere conversation melts lingering misunderstandings fast.',
      'shared quiet time deepens trust more than grand gestures.',
      'listening without defensiveness opens the door to fresh closeness.',
    ],
  },
  {
    tag: 'health', sentiment: 'neutral',
    leadins: [
      'Energy check for {SIGNS}!',
      'Protect your stamina this {VARA}, {SIGNS}:',
      'Moon in {CHANDRA_RASHI} reminds {SIGNS} to reset:',
      'Under {NAKSHATRA}, wellness guides {SIGNS}:',
      'Body-mind forecast for {SIGNS} on {TITHI}:',
      'Quick vitality tip for {SIGNS}:',
      '{TOP_SIGN} holds steady energy among {SIGNS} —',
      'Do not skip self-care, {SIGNS}:',
      'Today’s pace calls for balance, {SIGNS}:',
      'Listen to your sleep cycle today, {SIGNS}:',
    ],
    cores: [
      'steady hydration and light meals keep afternoon fatigue away.',
      'a short morning walk clears mental fog and boosts clarity.',
      'pacing work breaks protects your focus until sunset.',
    ],
  },
  {
    tag: 'caution', sentiment: 'cautious',
    leadins: [
      'Heads up {SIGNS}!',
      'Pause before reacting this {VARA}, {SIGNS}:',
      'One mistake to avoid today for {SIGNS}:',
      'Under {NAKSHATRA}, stay alert {SIGNS}:',
      'Cautious signal on {TITHI} for {SIGNS}:',
      'Read twice before signing, {SIGNS}:',
      'Moon in {CHANDRA_RASHI} warns {SIGNS}:',
      'Don’t rush big choices today, {SIGNS}:',
      'Keep your guard smartly up, {SIGNS}:',
      'Watch this subtle trap, {SIGNS} ({TOP_SIGN} included):',
    ],
    cores: [
      'hasty promises or blunt replies could spark avoidable friction.',
      'double-check numbers, travel times, and small contract details.',
      'letting ego drive a tense talk costs more than staying composed.',
    ],
  },
  {
    tag: 'remedy', sentiment: 'positive',
    leadins: [
      'Sacred remedy cue for {SIGNS}!',
      'Simple {VARA} harmony tip for {SIGNS}:',
      'Align your aura today, {SIGNS}:',
      'Under {NAKSHATRA}, try this mindful step, {SIGNS}:',
      'Calm planetary energy this {TITHI}, {SIGNS}:',
      'Small ritual, strong peace for {SIGNS}:',
      'Moon in {CHANDRA_RASHI} favors gentle grace for {SIGNS}:',
      'Unlock smoother flow today, {SIGNS} ({TOP_SIGN} leads):',
      'Before your day accelerates, {SIGNS}:',
      'A classic Vedic nudge for {SIGNS}:',
    ],
    cores: [
      'offer clean water or quiet gratitude at sunrise to steady focus.',
      'donate a modest meal or light an evening lamp for inner calm.',
      'keep your workspace tidy and chant softly for balanced energy.',
    ],
  },
  {
    tag: 'luck', sentiment: 'positive',
    leadins: [
      'Lucky spotlight on {SIGNS}!',
      'Fortune leans toward {TOP_SIGN} among {SIGNS} —',
      'Watch good timing click this {VARA}, {SIGNS}:',
      'Under {NAKSHATRA}, serendipity visits {SIGNS}:',
      'Bright cosmic break for {SIGNS} on {TITHI}:',
      'Moon in {CHANDRA_RASHI} smiles gently on {SIGNS}:',
      'Unexpected ease arrives for {SIGNS}:',
      'Check who gets the lucky boost among {SIGNS}:',
      'Don’t miss your golden window, {SIGNS}:',
      'Right-place, right-time alert for {SIGNS}:',
    ],
    cores: [
      'saying yes to a fresh introduction sparks welcome progress.',
      'trusting calm intuition helps you catch an overlooked opening.',
      'small courageous steps draw surprisingly supportive allies.',
    ],
  },
  {
    tag: 'transit', sentiment: 'neutral',
    leadins: [
      'Planetary shift update for {SIGNS}:',
      'Moon enters {CHANDRA_RASHI} — what it means for {SIGNS}:',
      '{NAKSHATRA} energy reshapes {VARA} for {SIGNS}:',
      'Sky-to-life breakdown for {SIGNS} this {TITHI}:',
      'Decode today’s transit for {SIGNS}:',
      '{TOP_SIGN} rides this shift strongest among {SIGNS}:',
      'Quiet sky change, real impact for {SIGNS}:',
      'Notice the mood turn today, {SIGNS}:',
      'Cosmic weather report for {SIGNS}:',
      'Why today feels different for {SIGNS}:',
    ],
    cores: [
      'priorities reorganize naturally around what truly matters long-term.',
      'emotional clarity replaces confusion once you slow your pace.',
      'flexibility helps you ride sudden schedule updates effortlessly.',
    ],
  },
  {
    tag: 'family', sentiment: 'neutral',
    leadins: [
      'Home and family pulse for {SIGNS}:',
      '{VARA} puts loved ones first for {SIGNS}:',
      'Under {NAKSHATRA}, domestic tone shifts for {SIGNS}:',
      'Check your household harmony, {SIGNS} this {TITHI}:',
      'Moon in {CHANDRA_RASHI} softens family ties for {SIGNS}:',
      'A thoughtful home reminder for {SIGNS}:',
      'Keep peace at the table today, {SIGNS}:',
      'Elders bring wise clues for {SIGNS}:',
      'Warm bonds grow closer for {SIGNS} ({TOP_SIGN} leads):',
      'Read this home forecast, {SIGNS}:',
    ],
    cores: [
      'patient listening resolves a small domestic worry gracefully.',
      'sharing dinner without screens rebuilds easy laughter at home.',
      'honoring a family commitment brings quiet respect and relief.',
    ],
  },
  {
    tag: 'business', sentiment: 'positive',
    leadins: [
      'Business pulse for {SIGNS}!',
      'Founders and traders of {SIGNS}, notice {VARA}:',
      '{TOP_SIGN} holds commercial edge among {SIGNS} —',
      'Under {NAKSHATRA}, deal flow wakes up for {SIGNS}:',
      'Client insight for {SIGNS} this {TITHI}:',
      'Moon in {CHANDRA_RASHI} boosts strategy for {SIGNS}:',
      'Growth mindset check for {SIGNS}:',
      'Before pitching today, {SIGNS}, remember:',
      'New partnership cue for {SIGNS}:',
      'Smart scaling signal for {SIGNS}:',
    ],
    cores: [
      'clear value propositions close negotiations faster than discounts.',
      'reconnecting with past clients unlocks low-effort repeat revenue.',
      'tightening delivery timelines earns trust that compounds quickly.',
    ],
  },
];

const RASHIFAL_HI_PILLARS: PillarSpec[] = [
  {
    tag: 'career', sentiment: 'positive',
    leadins: [
      '{SIGNS} के लिए करियर अलर्ट!',
      'इस {VARA} {SIGNS} के कार्यक्षेत्र में नई गति:',
      '{SIGNS} में आज {TOP_SIGN} करियर में सबसे आगे —',
      'चंद्रमा के {CHANDRA_RASHI} गोचर से {SIGNS} को संकेत:',
      '{NAKSHATRA} के प्रभाव में {SIGNS} के नौकरीपेशा लोग ध्यान दें:',
      'इस {TITHI} {SIGNS} के लिए बड़ा ऑफिस अपडेट:',
      'कामयाबी के करीब हैं {SIGNS}?',
      'रुकिए {SIGNS}, आज का {VARA} करियर संदेश देखें:',
      '{SIGNS} के लिए उन्नति का शुभ योग:',
      '{SIGNS} में {TOP_SIGN} का दबदबा कायम:',
    ],
    cores: [
      'शांत रहकर नेतृत्व करने से मान-सम्मान और सराहना जल्दी मिलेगी।',
      'अटके हुए प्रस्ताव शाम से पहले आगे बढ़ने के संकेत दे रहे हैं।',
      'स्पष्ट संवाद किसी सामान्य काम को बड़ी उपलब्धि में बदल सकता है।',
    ],
  },
  {
    tag: 'wealth', sentiment: 'positive',
    leadins: [
      '{SIGNS} के लिए धन संकेत!',
      'इस {VARA} {SIGNS} की आय पर खास नजर:',
      '{SIGNS} में {TOP_SIGN} आज धन-लाभ के शिखर पर —',
      '{NAKSHATRA} में {SIGNS} के आर्थिक योग बदल रहे हैं:',
      '{TITHI} पर {SIGNS} का बजट और लाभ संदेश:',
      '{SIGNS} के लिए स्मार्ट बचत का सुनहरा समय:',
      'पैसों से जुड़ा यह जरूरी संकेत सुनें {SIGNS}:',
      '{CHANDRA_RASHI} चंद्रमा से {SIGNS} को आर्थिक बल:',
      'अपनी आर्थिक चाल सँभालें {SIGNS}:',
      'आज {SIGNS} के लिए समृद्धि की तरंग:',
    ],
    cores: [
      'संयमित खर्च और सही योजना से अतिरिक्त लाभ सुरक्षित होगा।',
      'रुका हुआ धन या नया भुगतान स्रोत सहजता से खुल सकता है।',
      'जल्दबाजी की खरीदारी से बचकर लंबी बचत पर ध्यान दें।',
    ],
  },
  {
    tag: 'love', sentiment: 'positive',
    leadins: [
      '{SIGNS} के रिश्तों का आज का हाल!',
      'इस {VARA} {SIGNS} के प्रेम भाव में कोमलता:',
      '{NAKSHATRA} से {SIGNS} के दांपत्य व प्रेम में नई चमक:',
      '{SIGNS} में आज {TOP_SIGN} को रिश्तों में विशेष अपनापन —',
      '{CHANDRA_RASHI} में चंद्रमा से {SIGNS} को स्नेह संकेत:',
      '{TITHI} पर {SIGNS} के लिए मधुर संदेश:',
      'इस प्रेम संकेत को सेव रखें {SIGNS}:',
      'सच्चे संवाद का दिन है {SIGNS}:',
      'दिल की बात कहने से पहले {SIGNS} यह सुनें:',
      '{VARA} के प्रेम योग {SIGNS} को क्या बता रहे हैं:',
    ],
    cores: [
      'एक ईमानदार बातचीत पुरानी गलतफहमी को तुरंत दूर कर देगी।',
      'बड़े दिखावे से ज़्यादा साथ बिताया शांत समय भरोसा बढ़ाएगा।',
      'ध्यान से सुनना रिश्तों में नई मिठास और गहराई लाएगा।',
    ],
  },
  {
    tag: 'health', sentiment: 'neutral',
    leadins: [
      '{SIGNS} के लिए ऊर्जा और सेहत संदेश!',
      'इस {VARA} अपनी ऊर्जा बचाएँ {SIGNS}:',
      '{CHANDRA_RASHI} चंद्रमा की {SIGNS} को संतुलन सलाह:',
      '{NAKSHATRA} में {SIGNS} के लिए स्वास्थ्य संकेत:',
      '{TITHI} पर {SIGNS} का तन-मन मार्गदर्शन:',
      '{SIGNS} के लिए तुरंत काम आने वाला सेहत टिप:',
      '{SIGNS} में {TOP_SIGN} की ऊर्जा स्थिर —',
      'आज आराम को नज़रअंदाज़ न करें {SIGNS}:',
      'दिन की रफ़्तार के साथ संतुलन रखें {SIGNS}:',
      'नींद और दिनचर्या पर ध्यान दें {SIGNS}:',
    ],
    cores: [
      'पर्याप्त पानी और हल्का भोजन दोपहर की थकान से बचाएगा।',
      'सुबह की थोड़ी सैर मन का बोझ घटाकर एकाग्रता बढ़ाएगी।',
      'काम के बीच छोटे विश्राम से शाम तक ताज़गी बनी रहेगी।',
    ],
  },
  {
    tag: 'caution', sentiment: 'cautious',
    leadins: [
      'सावधान {SIGNS}!',
      'इस {VARA} प्रतिक्रिया से पहले ठहरें {SIGNS}:',
      'आज {SIGNS} को किस एक चूक से बचना है:',
      '{NAKSHATRA} में सतर्क रहें {SIGNS}:',
      '{TITHI} पर {SIGNS} के लिए जरूरी चेतावनी:',
      'दस्तखत या वादे से पहले दो बार पढ़ें {SIGNS}:',
      '{CHANDRA_RASHI} चंद्रमा का {SIGNS} को इशारा:',
      'बड़े फैसले जल्दबाजी में न लें {SIGNS}:',
      'आज समझदारी से सावधानी बरतें {SIGNS}:',
      '{SIGNS} ({TOP_SIGN} सहित) इस सूक्ष्म जोखिम को समझें:',
    ],
    cores: [
      'जल्दबाजी के वादे या तीखे शब्द अनावश्यक तनाव बढ़ा सकते हैं।',
      'आंकड़े, यात्रा समय और कागज़ी विवरण दोबारा अवश्य जाँचें।',
      'अहंकार की जगह धैर्य चुनना आज आपको बड़े नुकसान से बचाएगा।',
    ],
  },
  {
    tag: 'remedy', sentiment: 'positive',
    leadins: [
      '{SIGNS} के लिए आज का सरल उपाय!',
      'इस {VARA} शुभता बढ़ाने वाला टिप {SIGNS}:',
      'आज अपनी ऊर्जा को सकारात्मक करें {SIGNS}:',
      '{NAKSHATRA} में {SIGNS} अपनाएँ यह शांत उपाय:',
      '{TITHI} पर ग्रह संतुलन के लिए {SIGNS}:',
      'छोटा उपाय, गहरी शांति — {SIGNS} सुनें:',
      '{CHANDRA_RASHI} चंद्रमा से {SIGNS} को सौम्य कृपा:',
      '{SIGNS} ({TOP_SIGN} अग्रणी) के लिए दिन सुगम बनाने का मार्ग:',
      'दिन शुरू करने से पहले {SIGNS}:',
      '{SIGNS} के लिए पारंपरिक वैदिक प्रेरणा:',
    ],
    cores: [
      'प्रातः सूर्योदय पर जल अर्पण और कृतज्ञता से मन स्थिर रहेगा।',
      'थोड़ा दान करें या संध्या में दीपक जलाकर सकारात्मक ऊर्जा जगाएँ।',
      'कार्यस्थल स्वच्छ रखें और शांत मन से ईष्ट स्मरण करें।',
    ],
  },
  {
    tag: 'luck', sentiment: 'positive',
    leadins: [
      '{SIGNS} के लिए भाग्य संकेत!',
      '{SIGNS} में {TOP_SIGN} पर आज विशेष कृपा —',
      'इस {VARA} {SIGNS} का सही समय साथ देगा:',
      '{NAKSHATRA} से {SIGNS} को सुखद संयोग:',
      '{TITHI} पर {SIGNS} के लिए उज्ज्वल अवसर:',
      '{CHANDRA_RASHI} चंद्रमा की {SIGNS} पर शुभ दृष्टि:',
      'अप्रत्याशित सहजता का दिन है {SIGNS}:',
      'जानिए {SIGNS} में किसे मिलेगा भाग्य का साथ:',
      'अपना सुनहरा मौका न चूकें {SIGNS}:',
      'सही समय, सही कदम — {SIGNS} देखें:',
    ],
    cores: [
      'किसी नए परिचय या विचार को अपनाने से प्रगति की राह खुलेगी।',
      'शांत अंतर्ज्ञान पर भरोसा करने से छिपा अवसर पकड़ में आएगा।',
      'छोटा साहसी कदम उम्मीद से ज़्यादा सहयोगी साथ लाएगा।',
    ],
  },
  {
    tag: 'transit', sentiment: 'neutral',
    leadins: [
      '{SIGNS} के लिए आज का ग्रह गोचर अपडेट:',
      'चंद्रमा {CHANDRA_RASHI} में — {SIGNS} पर सीधा असर:',
      '{NAKSHATRA} से इस {VARA} {SIGNS} की दिशा बदली:',
      '{TITHI} का खगोलीय संदेश {SIGNS} के लिए:',
      'आज का गोचर {SIGNS} को सरल भाषा में:',
      '{SIGNS} में {TOP_SIGN} इस बदलाव को सबसे अच्छा निभाएगा:',
      'आकाश की शांत हलचल, {SIGNS} के जीवन पर असर:',
      'आज के बदलते मूड को समझें {SIGNS}:',
      '{SIGNS} का वैदिक गोचर संकेत:',
      'क्यों खास है आज का दिन {SIGNS} के लिए:',
    ],
    cores: [
      'प्राथमिकताएँ अपने-आप दीर्घकालिक लक्ष्यों के अनुसार सँवरेंगी।',
      'गति थोड़ी धीमी रखते ही उलझन की जगह स्पष्टता मिलेगी।',
      'लचीला रुख अचानक आए बदलावों को सहज अवसर बना देगा।',
    ],
  },
  {
    tag: 'family', sentiment: 'neutral',
    leadins: [
      '{SIGNS} के घर-परिवार का आज का संदेश:',
      'इस {VARA} अपनों का साथ खास रहेगा {SIGNS}:',
      '{NAKSHATRA} से {SIGNS} के घरेलू वातावरण में बदलाव:',
      '{TITHI} पर पारिवारिक समरसता देखें {SIGNS}:',
      '{CHANDRA_RASHI} चंद्रमा से {SIGNS} के रिश्ते सौम्य:',
      '{SIGNS} के लिए घर से जुड़ा मधुर सुझाव:',
      'घर में शांति बनाए रखने का टिप {SIGNS}:',
      'बड़ों की सलाह आज काम आएगी {SIGNS}:',
      '{SIGNS} ({TOP_SIGN} सहित) में अपनापन बढ़ेगा:',
      'परिवार के लिए यह संकेत पढ़ें {SIGNS}:',
    ],
    cores: [
      'धैर्यपूर्वक सुनने से कोई छोटी घरेलू चिंता आसानी से सुलझेगी।',
      'बिना मोबाइल के साथ भोजन करने से परिवार में हँसी-खुशी बढ़ेगी।',
      'किया हुआ पारिवारिक वादा निभाने से सम्मान और संतोष मिलेगा।',
    ],
  },
  {
    tag: 'business', sentiment: 'positive',
    leadins: [
      '{SIGNS} के व्यापारियों के लिए खास अलर्ट!',
      'व्यवसाय और स्टार्टअप वालों ({SIGNS}) के लिए {VARA}:',
      '{SIGNS} में {TOP_SIGN} को व्यापारिक बढ़त —',
      '{NAKSHATRA} से {SIGNS} की डील में नई हलचल:',
      '{TITHI} पर ग्राहक और बिक्री संकेत {SIGNS}:',
      '{CHANDRA_RASHI} चंद्रमा से {SIGNS} की रणनीति मजबूत:',
      'व्यापार विस्तार पर नजर रखें {SIGNS}:',
      'बड़ी बातचीत से पहले {SIGNS} यह याद रखें:',
      '{SIGNS} के लिए नई साझेदारी का योग:',
      'समझदार व्यापार चाल {SIGNS} के लिए:',
    ],
    cores: [
      'छूट देने से ज़्यादा स्पष्ट गुणवत्ता बताने से सौदे तेज़ी से पक्के होंगे।',
      'पुराने ग्राहकों से संपर्क करने पर दोबारा बिक्री के सरल अवसर मिलेंगे।',
      'समय पर डिलीवरी से बना विश्वास लंबे समय तक लाभ देगा।',
    ],
  },
];

// ============================================================================

export function buildAllBrandExpansionHooks(): GeneratedBrandHookRow[] {
  return [
    ...expandPillars('rashifal', 'B7_X300', 'en', 'reel_hook_3rashi', 14, ['3rashi', 'rashifal_x300'], RASHIFAL_EN_PILLARS),
    ...expandPillars('rashifal', 'B7_X300', 'hi', 'reel_hook_3rashi', 14, ['3rashi', 'rashifal_x300'], RASHIFAL_HI_PILLARS),
  ];
}
