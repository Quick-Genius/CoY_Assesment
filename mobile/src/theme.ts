import { Platform } from 'react-native';

/**
 * Exact visual design tokens aligned with Coy (app.getcoy.com & Play Store app).
 */
export const COLORS = {
  background: '#FFFFFF',
  outerBackdrop: '#F6F4FA',
  surface: '#FFFFFF',
  surfaceMuted: '#F6F4FA',
  lavender: '#E7E0FF',
  lavenderDot: '#C7BDEB',
  lavenderSoft: '#F6F4FA',
  peach: '#FFE1CF',
  mint: '#CBF4E0',
  yellow: '#FFE45C',
  sky: '#D7ECFF',
  ink: '#15121D',
  inkMuted: '#6D6979',
  inkLight: '#6D6979',
  pink: '#FF3D81',
  pinkStrong: '#D81E63',
  pinkSoft: '#FFE4EF',
  ok: '#0E8F48',
  danger: '#D92D3A',
  pass: '#15121D',
  border: '#15121D',
  borderSubtle: '#ECE9F2',
};

/**
 * Per-weight font families for Bricolage Grotesque.
 * Omit fontWeight alongside these on Android so Android does not fall back to Roboto.
 */
export const FONTS = {
  regular: 'BricolageGrotesque_400Regular',
  medium: 'BricolageGrotesque_500Medium',
  semiBold: 'BricolageGrotesque_600SemiBold',
  bold: 'BricolageGrotesque_700Bold',
  extraBold: 'BricolageGrotesque_800ExtraBold',
};

export const USE_NATIVE_DRIVER = Platform.OS !== 'web';
