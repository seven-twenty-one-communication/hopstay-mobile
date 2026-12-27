import { Platform, ViewStyle } from 'react-native';

export const colors = {
  // 60-30-10 Warm Ivory / Elevated Surface / Terracotta Brand Palette
  canvas: '#FBF9F6',
  surfaceLow: '#F5F3F0',
  surface: '#FFFFFF',
  border: '#E0BFB9',
  borderSubtle: '#EFE3DF',

  primary: '#A6331B',
  primaryPressed: '#C84B31',
  primarySoft: '#FDDBD4',

  secondary: '#2C694E',
  secondarySoft: '#AEEECB',
  secondarySoftInk: '#316E52',

  ai: '#00647D',
  aiActive: '#007F9D',
  aiSoft: '#E3F3F7',

  ink: '#1B1C1A',
  muted: '#58413C',
  inkInverse: '#FFFFFF',

  error: '#BA1A1A',
  errorSoft: '#FFDAD6',

  warningBg: '#FFF5E5',
  warningInk: '#8A5200',

  plateYellow: '#FDE047',
  plateInk: '#1B1C1A',

  scrimDark: 'rgba(0,0,0,0.80)',
  scrimMid: 'rgba(0,0,0,0.25)',
  glassDark: 'rgba(27,28,26,0.45)',
  glassLight: 'rgba(255,255,255,0.88)',
  glassPartner: 'rgba(255,255,255,0.12)',
  glassPartnerBorder: 'rgba(255,255,255,0.18)',
} as const;

export const fonts = {
  heading: 'Outfit_700Bold',
  headingSemi: 'Outfit_600SemiBold',
  body: 'HankenGrotesk_400Regular',
  bodyMedium: 'HankenGrotesk_500Medium',
  bodySemi: 'HankenGrotesk_600SemiBold',
  bodyBold: 'HankenGrotesk_700Bold',
  mono: 'RedditMono_500Medium',
  monoBold: 'RedditMono_700Bold',
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const maxWidths = {
  wide: 960, // Explore / Destination / Stay Detail / Partner Mode
  narrow: 680, // Checkout / Ride Booking / Wishlist / Trips / Profile / Ask Me
  auth: 520, // Auth card
} as const;

export const breakpoints = {
  rail: 600,
  twoCol: 640,
} as const;

export const shadows = {
  soft: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#1B1C1A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
    },
    android: {
      elevation: 2,
    },
    default: {},
  }) as ViewStyle,
  pill: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#1B1C1A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 14,
    },
    android: {
      elevation: 3,
    },
    default: {},
  }) as ViewStyle,
};
