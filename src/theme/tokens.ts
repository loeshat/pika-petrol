// Raw palette — do not use directly in components
const palette = {
  cream: '#F7F0E2',
  sage: '#D9E1C7',
  fern: '#A8B88E',
  terracotta: '#C97E65',
  cocoa: '#6B5A48',
} as const;

// Semantic tokens — always use these in components, never raw hex
export const tokens = {
  color: {
    bg: palette.cream,
    surface: '#FFFFFF',
    surfaceAlt: palette.sage,
    surfaceSunken: '#EFE6D4',

    primary: palette.terracotta,
    primaryPressed: '#B36A52',
    primarySoft: '#F0D5C9',

    accent: palette.fern,
    accentSoft: '#E4EBD4',

    success: palette.fern,
    warning: '#D9A441',
    danger: palette.terracotta,

    text: palette.cocoa,
    textMuted: '#8A7A66',
    textInverse: palette.cream,

    border: '#E0D6C2',
    borderStrong: palette.cocoa,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    pill: 999,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    '2xl': 32,
    '3xl': 48,
  },
  font: {
    display: 'Kalam_400Regular',
    body: 'ComicNeue_400Regular',
    mono: 'JetBrainsMono_400Regular',
  },
  shadow: {
    card: {
      shadowColor: '#6B5A48',
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },
  },
} as const;

export type ColorToken = keyof typeof tokens.color;
export type RadiusToken = keyof typeof tokens.radius;
export type SpacingToken = keyof typeof tokens.spacing;
