import type { TextStyle } from 'react-native';

export interface ThemeColors {
  mode: 'light' | 'dark';
  backdrop: string;
  bg: string;
  card: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryPressed: string;
  primarySoft: string;
  primaryInk: string;
  income: string;
  incomeSoft: string;
  expense: string;
  expenseSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  navBg: string;
  overlay: string;
  heroBg: string;
  heroText: string;
  heroSubtle: string;
  heroDivider: string;
  heroTrack: string;
  tabInactive: string;
}

export const LIGHT_COLORS: ThemeColors = {
  mode: 'light',
  backdrop: '#E9ECE6',
  bg: '#F6F7F4',
  card: '#FFFFFF',
  surface: '#EFF1ED',
  surfaceAlt: '#E5E9E2',
  border: '#E3E7E0',
  text: '#111815',
  textSecondary: '#55615B',
  textMuted: '#84908A',
  primary: '#0F766E',
  primaryPressed: '#0D5E58',
  primarySoft: '#E3F3F0',
  primaryInk: '#FFFFFF',
  income: '#15803D',
  incomeSoft: '#DCFCE7',
  expense: '#C2410C',
  expenseSoft: '#FFEDD5',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  navBg: 'rgba(255, 255, 255, 0.96)',
  overlay: 'rgba(17, 24, 21, 0.42)',
  heroBg: '#122620',
  heroText: '#F4F7F5',
  heroSubtle: 'rgba(244, 247, 245, 0.68)',
  heroDivider: 'rgba(244, 247, 245, 0.14)',
  heroTrack: 'rgba(244, 247, 245, 0.16)',
  tabInactive: '#7E8A84',
};

export const DARK_COLORS: ThemeColors = {
  mode: 'dark',
  backdrop: '#070A09',
  bg: '#0E1311',
  card: '#161D1A',
  surface: '#1F2824',
  surfaceAlt: '#26312C',
  border: '#28332E',
  text: '#F2F5F3',
  textSecondary: '#99A8A1',
  textMuted: '#6A7871',
  primary: '#2DD4BF',
  primaryPressed: '#14B8A6',
  primarySoft: 'rgba(45, 212, 191, 0.14)',
  primaryInk: '#0A1A18',
  income: '#4ADE80',
  incomeSoft: 'rgba(74, 222, 128, 0.14)',
  expense: '#FB923C',
  expenseSoft: 'rgba(251, 146, 60, 0.14)',
  warning: '#FBBF24',
  warningSoft: 'rgba(251, 191, 36, 0.14)',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.14)',
  navBg: 'rgba(22, 29, 26, 0.96)',
  overlay: 'rgba(0, 0, 0, 0.64)',
  heroBg: '#14332C',
  heroText: '#F4F7F5',
  heroSubtle: 'rgba(244, 247, 245, 0.68)',
  heroDivider: 'rgba(244, 247, 245, 0.14)',
  heroTrack: 'rgba(244, 247, 245, 0.18)',
  tabInactive: '#6B7A73',
};

export const RADII = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 999,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const TABULAR_NUM: TextStyle = {
  fontVariant: ['tabular-nums'],
};
