/**
 * AirGuard AI — Pastel Sky-Blue Design System & CPCB AQI Palette
 */

export const Colors = {
  // Primary Pastel Sky-Blue Surfaces
  mainBg: '#EAF4FF',
  secondaryBg: '#DCEEFF',
  primaryBlue: '#3987F5',
  primaryBlueSoft: '#E3F0FF',
  cardBg: '#FFFFFF',
  cardBorder: '#E1ECFA',
  cardShadow: 'rgba(23, 43, 77, 0.08)',

  // Typography
  primaryText: '#172B4D',
  secondaryText: '#718096',
  mutedText: '#94A3B8',
  white: '#FFFFFF',

  // Official Indian CPCB AQI Colors
  aqiGood: '#00B050',         // 0–50
  aqiGoodSoft: '#E6F7EE',
  aqiSatisfactory: '#92D050', // 51–100
  aqiSatisfactorySoft: '#F3FAE8',
  aqiModerate: '#FFC000',     // 101–200
  aqiModerateSoft: '#FFF8E1',
  aqiPoor: '#FF7E00',         // 201–300
  aqiPoorSoft: '#FFF1E6',
  aqiVeryPoor: '#FF0000',     // 301–400
  aqiVeryPoorSoft: '#FFEBEB',
  aqiSevere: '#8B0000',       // 401–500
  aqiSevereSoft: '#F5E6E6',
  aqiUnavailable: '#94A3B8',
  aqiUnavailableSoft: '#F1F5F9',

  // Backward-compatible aliases for legacy components if referenced
  background: '#EAF4FF',
  card: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceLight: '#DCEEFF',
  border: '#E1ECFA',
  text: '#172B4D',
  textPrimary: '#172B4D',
  textSecondary: '#718096',
  textMuted: '#94A3B8',
  textLight: '#FFFFFF',
  primary: '#3987F5',
  accentTeal: '#3987F5',
  primaryNavy: '#172B4D',
  warning: '#FF7E00',
  danger: '#FF0000',
  success: '#00B050',
  aqiGoodBg: '#E6F7EE',
  aqiSatisfactoryBg: '#F3FAE8',
  aqiModerateBg: '#FFF8E1',
  aqiPoorBg: '#FFF1E6',
  aqiVeryPoorBg: '#FFEBEB',
  aqiSevereBg: '#F5E6E6',
  aqiUnavailableBg: '#F1F5F9',
};

export function getAQIColor(category?: string | null): string {
  switch (category?.toLowerCase()) {
    case 'good':
      return Colors.aqiGood;
    case 'satisfactory':
      return Colors.aqiSatisfactory;
    case 'moderate':
      return Colors.aqiModerate;
    case 'poor':
      return Colors.aqiPoor;
    case 'very poor':
      return Colors.aqiVeryPoor;
    case 'severe':
      return Colors.aqiSevere;
    default:
      return Colors.aqiUnavailable;
  }
}

export function getAQIBgColor(category?: string | null): string {
  switch (category?.toLowerCase()) {
    case 'good':
      return Colors.aqiGoodSoft;
    case 'satisfactory':
      return Colors.aqiSatisfactorySoft;
    case 'moderate':
      return Colors.aqiModerateSoft;
    case 'poor':
      return Colors.aqiPoorSoft;
    case 'very poor':
      return Colors.aqiVeryPoorSoft;
    case 'severe':
      return Colors.aqiSevereSoft;
    default:
      return Colors.aqiUnavailableSoft;
  }
}
