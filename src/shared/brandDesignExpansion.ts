import type { BackdropSceneKey } from './expandedVideoTemplates';

export type BrandExpansionSlug = 'rashifal';
export type BrandExpansionTemplateId = `rf_${string}`;

type DeityKey = 'ganesh' | 'laxmi' | 'hanuman' | 'vishnu' | 'brahma' | 'shera_wali';
type FrameStyle =
  | 'temple_toran'
  | 'nakshatra_chakra'
  | 'sacred_yantra'
  | 'surya_chandra'
  | 'navagraha_stars'
  | 'editorial_luxe';

interface BrandDeityMeta {
  key: DeityKey;
  shortName: string;
  title: string;
  hindiShort: string;
  hindiName: string;
}

const BRAND_DEITIES: BrandDeityMeta[] = [
  { key: 'ganesh', shortName: 'Ganesh', title: 'Lord Ganesh Ji', hindiShort: 'गणेश', hindiName: 'श्री गणेश जी' },
  { key: 'laxmi', shortName: 'Mahalaxmi', title: 'Goddess Lakshmi Mata', hindiShort: 'महालक्ष्मी', hindiName: 'माँ महालक्ष्मी' },
  { key: 'hanuman', shortName: 'Hanuman', title: 'Lord Hanuman Ji', hindiShort: 'हनुमान', hindiName: 'श्री हनुमान जी' },
  { key: 'vishnu', shortName: 'Narayan', title: 'Lord Vishnu Ji', hindiShort: 'नारायण', hindiName: 'श्री विष्णु जी' },
  { key: 'brahma', shortName: 'Brahma', title: 'Lord Brahma Ji', hindiShort: 'ब्रह्मा', hindiName: 'श्री ब्रह्मा जी' },
  { key: 'shera_wali', shortName: 'Shera Wali', title: 'Shera Wali Mata', hindiShort: 'शेरा वाली', hindiName: 'शेरा वाली माता' },
];

interface BrandBackdropMeta {
  key: BackdropSceneKey;
  label: string;
  hindiLabel: string;
  isLightTheme: boolean;
}

interface BrandPaletteStyle {
  slug: string;
  label: string;
  hindiLabel: string;
  frameStyle: FrameStyle;
  cardRadius: number;
  borderWidth: number;
  feeling: string;
  bgPrimary: string;
  bgSecondary: string;
  bgTertiary: string;
  surfaceCard: string;
  surfaceCardOpacity: number;
  surfaceInfoCard: string;
  borderPrimary: string;
  borderSecondary: string;
  accent: string;
  accentHighlight: string;
  accentMuted: string;
  textHeading: string;
  textBody: string;
  textMuted: string;
  numberBadgeBg: string;
  numberBadgeText: string;
  badgeBg: string;
  badgeText: string;
  particlePrimary: string;
  particleSecondary: string;
  subtitleText: string;
  subtitleOutline: string;
  subtitleBoxBg: string;
  isLightTheme: boolean;
}

interface BrandPackConfig {
  slug: BrandExpansionSlug;
  prefix: 'rf';
  brandLabel: string;
  brandHindi: string;
  backdrops: BrandBackdropMeta[]; // 6 light + 6 dark = 12
  lightStyles: BrandPaletteStyle[]; // 4 curated light styles
  darkStyles: BrandPaletteStyle[]; // 4 curated dark styles
  flagshipLight: BrandPaletteStyle;
  flagshipDark: BrandPaletteStyle;
}

const BRAND_PACKS: BrandPackConfig[] = [
  // =========================================================================
  // 1. RASHIFAL — Celestial Zodiac & Navagraha (12 backdrops -> 300 designs)
  // =========================================================================
  {
    slug: 'rashifal',
    prefix: 'rf',
    brandLabel: 'Rashifal',
    brandHindi: 'राशिफल',
    backdrops: [
      { key: 'rf_lt_surya_dawn', label: 'Surya Dawn', hindiLabel: 'सूर्य प्रभात', isLightTheme: true },
      { key: 'rf_lt_pearl_dome', label: 'Pearl Observatory', hindiLabel: 'मोती वेधशाला', isLightTheme: true },
      { key: 'rf_lt_amber_lotus', label: 'Amber Lotus', hindiLabel: 'अम्बर कमल', isLightTheme: true },
      { key: 'rf_lt_jade_horizon', label: 'Jade Horizon', hindiLabel: 'हरित क्षितिज', isLightTheme: true },
      { key: 'rf_lt_rose_aurora', label: 'Rose Aurora', hindiLabel: 'गुलाबी ऊषा', isLightTheme: true },
      { key: 'rf_lt_champagne_sky', label: 'Champagne Sky', hindiLabel: 'शैम्पेन नभ', isLightTheme: true },
      { key: 'rf_dk_navagraha_dome', label: 'Navagraha Dome', hindiLabel: 'नवग्रह गुंबद', isLightTheme: false },
      { key: 'rf_dk_royal_indigo', label: 'Royal Indigo', hindiLabel: 'राजसी नील', isLightTheme: false },
      { key: 'rf_dk_crimson_eclipse', label: 'Crimson Eclipse', hindiLabel: 'सिंदूर ग्रहण', isLightTheme: false },
      { key: 'rf_dk_emerald_cosmos', label: 'Emerald Cosmos', hindiLabel: 'पन्ना ब्रह्मांड', isLightTheme: false },
      { key: 'rf_dk_obsidian_astrolabe', label: 'Obsidian Astrolabe', hindiLabel: 'कृष्ण यंत्र', isLightTheme: false },
      { key: 'rf_dk_amethyst_nebula', label: 'Amethyst Nebula', hindiLabel: 'जमुनी निहारिका', isLightTheme: false },
    ],
    lightStyles: [
      {
        slug: 'solar_gold',
        label: 'Solar Gold',
        hindiLabel: 'सूर्य स्वर्ण',
        frameStyle: 'surya_chandra',
        cardRadius: 20,
        borderWidth: 2.3,
        feeling: 'Warm, uplifting, auspicious daily zodiac clarity',
        bgPrimary: '#FAF3E3', bgSecondary: '#FFFDF7', bgTertiary: '#EFDFC0',
        surfaceCard: '#FFFDF8', surfaceCardOpacity: 0.94, surfaceInfoCard: '#FBF0D9',
        borderPrimary: '#C68A24', borderSecondary: '#8B5912',
        accent: '#C98A1C', accentHighlight: '#F7D57E', accentMuted: '#8F641D',
        textHeading: '#34150E', textBody: '#241410', textMuted: '#6D3E1C',
        numberBadgeBg: '#7A2018', numberBadgeText: '#FFF4CE',
        badgeBg: '#8A2A14', badgeText: '#FFF6D8',
        particlePrimary: '#FFE7A3', particleSecondary: '#E7B043',
        subtitleText: '#FFF9EC', subtitleOutline: '#2B140C', subtitleBoxBg: '#2B140C',
        isLightTheme: true,
      },
      {
        slug: 'sindoor_ivory',
        label: 'Sindoor Ivory',
        hindiLabel: 'सिंदूर आइवरी',
        frameStyle: 'temple_toran',
        cardRadius: 22,
        borderWidth: 2.1,
        feeling: 'Devotional, radiant, high-contrast Hindi readability',
        bgPrimary: '#FCF4EE', bgSecondary: '#FFFCFA', bgTertiary: '#F4DFD0',
        surfaceCard: '#FFFDFA', surfaceCardOpacity: 0.95, surfaceInfoCard: '#FBECE2',
        borderPrimary: '#B84B24', borderSecondary: '#7E2B14',
        accent: '#C2531E', accentHighlight: '#F7C986', accentMuted: '#8E3E1D',
        textHeading: '#3D1214', textBody: '#281212', textMuted: '#782F22',
        numberBadgeBg: '#8E1D24', numberBadgeText: '#FFF2DC',
        badgeBg: '#A62D1C', badgeText: '#FFF5E0',
        particlePrimary: '#FFD7B2', particleSecondary: '#E89B4D',
        subtitleText: '#FFF8F0', subtitleOutline: '#320F12', subtitleBoxBg: '#320F12',
        isLightTheme: true,
      },
      {
        slug: 'teal_pearl',
        label: 'Teal Pearl',
        hindiLabel: 'नील-मोती',
        frameStyle: 'nakshatra_chakra',
        cardRadius: 18,
        borderWidth: 2.0,
        feeling: 'Calm, sharp, analytical sidereal precision',
        bgPrimary: '#F0F6F5', bgSecondary: '#FAFEFD', bgTertiary: '#DCEBE8',
        surfaceCard: '#FCFFFE', surfaceCardOpacity: 0.95, surfaceInfoCard: '#E6F2F0',
        borderPrimary: '#1E6B68', borderSecondary: '#144947',
        accent: '#1F736E', accentHighlight: '#D4A848', accentMuted: '#3E6B68',
        textHeading: '#102F33', textBody: '#16282B', textMuted: '#375B60',
        numberBadgeBg: '#135252', numberBadgeText: '#F4F9F7',
        badgeBg: '#165F5B', badgeText: '#FFF6DB',
        particlePrimary: '#D8F5EE', particleSecondary: '#E8C56E',
        subtitleText: '#F4FCFB', subtitleOutline: '#0D292D', subtitleBoxBg: '#0D292D',
        isLightTheme: true,
      },
      {
        slug: 'royal_plum_cream',
        label: 'Plum Cream',
        hindiLabel: 'राजसी जामुनी',
        frameStyle: 'navagraha_stars',
        cardRadius: 20,
        borderWidth: 2.2,
        feeling: 'Regal, mystical, luxury editorial zodiac look',
        bgPrimary: '#F7F1F6', bgSecondary: '#FFFDFD', bgTertiary: '#EADCE8',
        surfaceCard: '#FFFCFE', surfaceCardOpacity: 0.94, surfaceInfoCard: '#F4E9F3',
        borderPrimary: '#7B346E', borderSecondary: '#4E1C47',
        accent: '#B58326', accentHighlight: '#F0D07B', accentMuted: '#7A4E73',
        textHeading: '#2F112E', textBody: '#251324', textMuted: '#633560',
        numberBadgeBg: '#5C1E57', numberBadgeText: '#FFF2D6',
        badgeBg: '#6B2464', badgeText: '#FFF5DA',
        particlePrimary: '#F4DCF2', particleSecondary: '#EFC969',
        subtitleText: '#FDF7FD', subtitleOutline: '#240C24', subtitleBoxBg: '#240C24',
        isLightTheme: true,
      },
    ],
    darkStyles: [
      {
        slug: 'sapphire_gold',
        label: 'Sapphire Gold',
        hindiLabel: 'नीलम स्वर्ण',
        frameStyle: 'navagraha_stars',
        cardRadius: 20,
        borderWidth: 2.2,
        feeling: 'Cinematic midnight astrology broadcast',
        bgPrimary: '#091128', bgSecondary: '#111E42', bgTertiary: '#1B2B5C',
        surfaceCard: '#0E1938', surfaceCardOpacity: 0.88, surfaceInfoCard: '#14234B',
        borderPrimary: '#E3B652', borderSecondary: '#8F6A20',
        accent: '#F0C562', accentHighlight: '#FFF0B8', accentMuted: '#B89B54',
        textHeading: '#FFF4D2', textBody: '#F2F5FC', textMuted: '#B7C6E6',
        numberBadgeBg: '#1D336E', numberBadgeText: '#FFEFA8',
        badgeBg: '#8A2B26', badgeText: '#FFF6D8',
        particlePrimary: '#FFEBA8', particleSecondary: '#8AB8FF',
        subtitleText: '#FFFDF5', subtitleOutline: '#070D20', subtitleBoxBg: '#070D20',
        isLightTheme: false,
      },
      {
        slug: 'crimson_amber',
        label: 'Crimson Amber',
        hindiLabel: 'सिंदूर अम्बर',
        frameStyle: 'temple_toran',
        cardRadius: 22,
        borderWidth: 2.3,
        feeling: 'Bold, devotional, high-energy forecast reel',
        bgPrimary: '#1F080D', bgSecondary: '#340F17', bgTertiary: '#4D1822',
        surfaceCard: '#290B12', surfaceCardOpacity: 0.89, surfaceInfoCard: '#3A111B',
        borderPrimary: '#E9B957', borderSecondary: '#9D6D22',
        accent: '#F3C766', accentHighlight: '#FFF1C2', accentMuted: '#C79B50',
        textHeading: '#FFF1CB', textBody: '#FBF1EC', textMuted: '#E5BFBA',
        numberBadgeBg: '#6B1826', numberBadgeText: '#FFEFA8',
        badgeBg: '#A62328', badgeText: '#FFF5D8',
        particlePrimary: '#FFDC8B', particleSecondary: '#FF9E6E',
        subtitleText: '#FFF8EC', subtitleOutline: '#1A050A', subtitleBoxBg: '#1A050A',
        isLightTheme: false,
      },
      {
        slug: 'emerald_star',
        label: 'Emerald Star',
        hindiLabel: 'पन्ना नक्षत्र',
        frameStyle: 'nakshatra_chakra',
        cardRadius: 18,
        borderWidth: 2.1,
        feeling: 'Prosperous, luminous, balanced cosmic luxury',
        bgPrimary: '#061D1C', bgSecondary: '#0C2E2B', bgTertiary: '#14443F',
        surfaceCard: '#082422', surfaceCardOpacity: 0.89, surfaceInfoCard: '#0F3532',
        borderPrimary: '#DFB658', borderSecondary: '#866927',
        accent: '#ECC667', accentHighlight: '#FFF1C4', accentMuted: '#9FB3A2',
        textHeading: '#FFF5D6', textBody: '#EEF7F4', textMuted: '#B3D3CB',
        numberBadgeBg: '#134A45', numberBadgeText: '#FFF0B8',
        badgeBg: '#196159', badgeText: '#FFF5D6',
        particlePrimary: '#D9FFEC', particleSecondary: '#F6CC6B',
        subtitleText: '#F6FFFC', subtitleOutline: '#051716', subtitleBoxBg: '#051716',
        isLightTheme: false,
      },
      {
        slug: 'obsidian_violet',
        label: 'Obsidian Violet',
        hindiLabel: 'कृष्ण जमुनी',
        frameStyle: 'surya_chandra',
        cardRadius: 20,
        borderWidth: 2.2,
        feeling: 'Mystical deep-space zodiac authority',
        bgPrimary: '#110A22', bgSecondary: '#1E133A', bgTertiary: '#2F1F56',
        surfaceCard: '#170E2E', surfaceCardOpacity: 0.89, surfaceInfoCard: '#231642',
        borderPrimary: '#E3B95F', borderSecondary: '#8B6828',
        accent: '#EFC970', accentHighlight: '#FFF0C2', accentMuted: '#B8A4CF',
        textHeading: '#FFF3D4', textBody: '#F4F0FA', textMuted: '#C9BBE0',
        numberBadgeBg: '#3D2470', numberBadgeText: '#FFF1BD',
        badgeBg: '#5B2B8A', badgeText: '#FFF5D8',
        particlePrimary: '#EAD2FF', particleSecondary: '#F5C968',
        subtitleText: '#FCF9FF', subtitleOutline: '#0D081B', subtitleBoxBg: '#0D081B',
        isLightTheme: false,
      },
    ],
    flagshipLight: {
      slug: 'maharaja_pearl',
      label: 'Maharaja Pearl',
      hindiLabel: 'महाराजा मोती',
      frameStyle: 'editorial_luxe',
      cardRadius: 24,
      borderWidth: 2.5,
      feeling: 'Signature flagship light zodiac edition',
      bgPrimary: '#FCF7EC', bgSecondary: '#FFFFFF', bgTertiary: '#F0E1C6',
      surfaceCard: '#FFFDF9', surfaceCardOpacity: 0.96, surfaceInfoCard: '#F9EEDB',
      borderPrimary: '#BA8422', borderSecondary: '#7A5212',
      accent: '#C48A1E', accentHighlight: '#FCE097', accentMuted: '#8B6627',
      textHeading: '#2C1210', textBody: '#201311', textMuted: '#684122',
      numberBadgeBg: '#6B1A20', numberBadgeText: '#FFF4CE',
      badgeBg: '#7E1E26', badgeText: '#FFF6D8',
      particlePrimary: '#FFE7A3', particleSecondary: '#E7B043',
      subtitleText: '#FFF9EC', subtitleOutline: '#24100E', subtitleBoxBg: '#24100E',
      isLightTheme: true,
    },
    flagshipDark: {
      slug: 'sovereign_cosmos',
      label: 'Sovereign Cosmos',
      hindiLabel: 'सम्राट ब्रह्मांड',
      frameStyle: 'editorial_luxe',
      cardRadius: 24,
      borderWidth: 2.5,
      feeling: 'Signature flagship dark zodiac edition',
      bgPrimary: '#080C1C', bgSecondary: '#111A38', bgTertiary: '#1D2952',
      surfaceCard: '#0C142E', surfaceCardOpacity: 0.90, surfaceInfoCard: '#142044',
      borderPrimary: '#ECC05C', borderSecondary: '#946F22',
      accent: '#F5CD6B', accentHighlight: '#FFF2C6', accentMuted: '#C4A55E',
      textHeading: '#FFF5D6', textBody: '#F4F6FC', textMuted: '#BDCBE8',
      numberBadgeBg: '#213670', numberBadgeText: '#FFF2BD',
      badgeBg: '#912A22', badgeText: '#FFF7DA',
      particlePrimary: '#FFEBA8', particleSecondary: '#95BFFF',
      subtitleText: '#FFFDF5', subtitleOutline: '#060917', subtitleBoxBg: '#060917',
      isLightTheme: false,
    },
  },
];

export function isBrandExpansionTemplateId(id?: string | null): boolean {
  if (!id) return false;
  return id.startsWith('rf_');
}

export function getBrandExpansionTemplateIdsBySlug(slug: BrandExpansionSlug): string[] {
  const pack = BRAND_PACKS.find((p) => p.slug === slug);
  if (!pack) return [];
  const ids: string[] = [];
  for (const backdrop of pack.backdrops) {
    const styles = backdrop.isLightTheme ? pack.lightStyles : pack.darkStyles;
    for (const deity of BRAND_DEITIES) {
      for (const st of styles) {
        ids.push(`${pack.prefix}_${backdrop.key.slice(6)}_${deity.key}_${st.slug}`);
      }
    }
  }
  const lightBackdrops = pack.backdrops.filter((b) => b.isLightTheme);
  const darkBackdrops = pack.backdrops.filter((b) => !b.isLightTheme);
  BRAND_DEITIES.forEach((deity, idx) => {
    const lb = lightBackdrops[idx % lightBackdrops.length];
    const db = darkBackdrops[idx % darkBackdrops.length];
    ids.push(`${pack.prefix}_sig_lt_${deity.key}_${lb.key.slice(6)}`);
    ids.push(`${pack.prefix}_sig_dk_${deity.key}_${db.key.slice(6)}`);
  });
  return ids;
}

export function computeHexContrastRatio(hexA: string, hexB: string): number {
  const lum = (hex: string): number => {
    const clean = hex.replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const r = parseInt(full.slice(0, 2), 16) / 255;
    const g = parseInt(full.slice(2, 4), 16) / 255;
    const b = parseInt(full.slice(4, 6), 16) / 255;
    const toLin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  };
  const l1 = lum(hexA);
  const l2 = lum(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

/**
 * Builds 300 Rashifal-exclusive designs using 12 sacred backdrops (6 light + 6 dark), 6 deities,
 * 4 curated WCAG-verified palette/frame presets (288), plus 12 signature flagship editions (300 total).
 */
export function buildBrandExpansionTemplates<TTypography, TTemplate>(
  typography: TTypography,
  startCode = 73
): Record<string, TTemplate> {
  const result: Record<string, unknown> = {};
  let codeNum = startCode;

  for (const pack of BRAND_PACKS) {
    // 1. 12 backdrops × 6 deities × 4 curated styles = 288 templates per brand
    for (const backdrop of pack.backdrops) {
      const styles = backdrop.isLightTheme ? pack.lightStyles : pack.darkStyles;
      const bdShort = backdrop.key.slice(6); // strip 'rf_lt_' / 'rf_dk_'
      for (const deity of BRAND_DEITIES) {
        for (const st of styles) {
          const id = `${pack.prefix}_${bdShort}_${deity.key}_${st.slug}`;
          const code = String(codeNum).padStart(3, '0');
          const name = `${deity.shortName} ${backdrop.label} · ${st.label}`;
          const hindiName = `${deity.hindiShort} ${backdrop.hindiLabel} · ${st.hindiLabel}`;
          result[id] = {
            id,
            code,
            name,
            hindiName,
            tagline: `${pack.brandLabel} · ${deity.title} · ${backdrop.label}`,
            description: `${pack.brandLabel} exclusive broadcast design pairing ${deity.title} with the ${backdrop.label} sacred backdrop and ${st.label} (${backdrop.isLightTheme ? 'Light' : 'Dark'}) typography system.`,
            feeling: st.feeling,
            layoutVariant: 'broadcast_astro_reel',
            legacyThemeName: name,
            deityKey: deity.key,
            deityName: deity.title,
            deityHindiName: deity.hindiName,
            defaultFrameStyle: st.frameStyle,
            backdropKey: backdrop.key,
            colors: {
              bgPrimary: st.bgPrimary,
              bgSecondary: st.bgSecondary,
              bgTertiary: st.bgTertiary,
              surfaceCard: st.surfaceCard,
              surfaceCardOpacity: st.surfaceCardOpacity,
              surfaceInfoCard: st.surfaceInfoCard,
              borderPrimary: st.borderPrimary,
              borderSecondary: st.borderSecondary,
              accent: st.accent,
              accentHighlight: st.accentHighlight,
              accentMuted: st.accentMuted,
              textHeading: st.textHeading,
              textBody: st.textBody,
              textMuted: st.textMuted,
              numberBadgeBg: st.numberBadgeBg,
              numberBadgeText: st.numberBadgeText,
              badgeBg: st.badgeBg,
              badgeText: st.badgeText,
              particlePrimary: st.particlePrimary,
              particleSecondary: st.particleSecondary,
              subtitleText: st.subtitleText,
              subtitleOutline: st.subtitleOutline,
              subtitleBoxBg: st.subtitleBoxBg,
              isLightTheme: st.isLightTheme,
            },
            typography,
            cardRadius: st.cardRadius,
            borderWidth: st.borderWidth,
            decorStyle: 'broadcast_zodiac_chakra',
          };
          codeNum += 1;
        }
      }
    }

    // 2. 12 Signature Flagship editions per brand (6 light + 6 dark, 2 per deity)
    const lightBackdrops = pack.backdrops.filter((b) => b.isLightTheme);
    const darkBackdrops = pack.backdrops.filter((b) => !b.isLightTheme);
    BRAND_DEITIES.forEach((deity, idx) => {
      const pairs = [
        { mode: 'lt', bd: lightBackdrops[idx % lightBackdrops.length], st: pack.flagshipLight },
        { mode: 'dk', bd: darkBackdrops[idx % darkBackdrops.length], st: pack.flagshipDark },
      ];
      for (const p of pairs) {
        const bdShort = p.bd.key.slice(6);
        const id = `${pack.prefix}_sig_${p.mode}_${deity.key}_${bdShort}`;
        const code = String(codeNum).padStart(3, '0');
        const name = `${deity.shortName} ${p.st.label} (${p.bd.label})`;
        const hindiName = `${deity.hindiShort} ${p.st.hindiLabel} (${p.bd.hindiLabel})`;
        result[id] = {
          id,
          code,
          name,
          hindiName,
          tagline: `${pack.brandLabel} Signature · ${deity.title}`,
          description: `${pack.brandLabel} flagship ${p.st.isLightTheme ? 'light' : 'dark'} edition combining ${deity.title} over ${p.bd.label} with editorial temple gold framing.`,
          feeling: p.st.feeling,
          layoutVariant: 'broadcast_astro_reel',
          legacyThemeName: name,
          deityKey: deity.key,
          deityName: deity.title,
          deityHindiName: deity.hindiName,
          defaultFrameStyle: p.st.frameStyle,
          backdropKey: p.bd.key,
          colors: {
            bgPrimary: p.st.bgPrimary,
            bgSecondary: p.st.bgSecondary,
            bgTertiary: p.st.bgTertiary,
            surfaceCard: p.st.surfaceCard,
            surfaceCardOpacity: p.st.surfaceCardOpacity,
            surfaceInfoCard: p.st.surfaceInfoCard,
            borderPrimary: p.st.borderPrimary,
            borderSecondary: p.st.borderSecondary,
            accent: p.st.accent,
            accentHighlight: p.st.accentHighlight,
            accentMuted: p.st.accentMuted,
            textHeading: p.st.textHeading,
            textBody: p.st.textBody,
            textMuted: p.st.textMuted,
            numberBadgeBg: p.st.numberBadgeBg,
            numberBadgeText: p.st.numberBadgeText,
            badgeBg: p.st.badgeBg,
            badgeText: p.st.badgeText,
            particlePrimary: p.st.particlePrimary,
            particleSecondary: p.st.particleSecondary,
            subtitleText: p.st.subtitleText,
            subtitleOutline: p.st.subtitleOutline,
            subtitleBoxBg: p.st.subtitleBoxBg,
            isLightTheme: p.st.isLightTheme,
          },
          typography,
          cardRadius: p.st.cardRadius,
          borderWidth: p.st.borderWidth,
          decorStyle: 'broadcast_zodiac_chakra',
        };
        codeNum += 1;
      }
    });
  }

  return result as Record<string, TTemplate>;
}
