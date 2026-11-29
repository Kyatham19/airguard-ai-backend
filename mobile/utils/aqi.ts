/**
 * Single Reusable Indian CPCB AQI Category Utility
 * Used consistently across all screens, gauges, charts, maps, and animations.
 */

import { Colors } from '../constants/colors';

export type AQICategoryName =
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe'
  | 'Unavailable';

export interface AQIMeta {
  category: AQICategoryName;
  color: string;
  softBg: string;
  skyTopTint: string;
  skyBottomTint: string;
  hazeOpacity: number;
  smokeOpacity: number;
  particleCount: number;
  cloudSpeedMultiplier: number;
  severityLevel: number; // 0 = unavailable, 1 = Good ... 6 = Severe
  pulseAlert: boolean;
  shortAdvice: string;
  emoji: string;
}

const CATEGORY_CONFIG: Record<AQICategoryName, Omit<AQIMeta, 'category'>> = {
  Good: {
    color: Colors.aqiGood,
    softBg: Colors.aqiGoodSoft,
    skyTopTint: '#C8E6FF',
    skyBottomTint: '#EAF4FF',
    hazeOpacity: 0.0,
    smokeOpacity: 0.0,
    particleCount: 2,
    cloudSpeedMultiplier: 1.0,
    severityLevel: 1,
    pulseAlert: false,
    shortAdvice: 'Fresh air! Great for outdoor activities',
    emoji: '😊',
  },
  Satisfactory: {
    color: Colors.aqiSatisfactory,
    softBg: Colors.aqiSatisfactorySoft,
    skyTopTint: '#D4EBFF',
    skyBottomTint: '#EDF6FF',
    hazeOpacity: 0.08,
    smokeOpacity: 0.0,
    particleCount: 4,
    cloudSpeedMultiplier: 0.9,
    severityLevel: 2,
    pulseAlert: false,
    shortAdvice: 'Acceptable air quality for most people',
    emoji: '🙂',
  },
  Moderate: {
    color: Colors.aqiModerate,
    softBg: Colors.aqiModerateSoft,
    skyTopTint: '#FDE8C8',
    skyBottomTint: '#FFF5E6',
    hazeOpacity: 0.22,
    smokeOpacity: 0.14,
    particleCount: 8,
    cloudSpeedMultiplier: 0.75,
    severityLevel: 3,
    pulseAlert: false,
    shortAdvice: 'Sensitive groups should limit outdoor exertion',
    emoji: '😐',
  },
  Poor: {
    color: Colors.aqiPoor,
    softBg: Colors.aqiPoorSoft,
    skyTopTint: '#FAD5B8',
    skyBottomTint: '#FDE9D9',
    hazeOpacity: 0.36,
    smokeOpacity: 0.34,
    particleCount: 12,
    cloudSpeedMultiplier: 0.65,
    severityLevel: 4,
    pulseAlert: false,
    shortAdvice: 'Wear a mask when you are outside',
    emoji: '😷',
  },
  'Very Poor': {
    color: Colors.aqiVeryPoor,
    softBg: Colors.aqiVeryPoorSoft,
    skyTopTint: '#F5C4C4',
    skyBottomTint: '#FBE0E0',
    hazeOpacity: 0.48,
    smokeOpacity: 0.52,
    particleCount: 16,
    cloudSpeedMultiplier: 0.55,
    severityLevel: 5,
    pulseAlert: true,
    shortAdvice: 'Avoid prolonged outdoor activities & wear N95',
    emoji: '😷',
  },
  Severe: {
    color: Colors.aqiSevere,
    softBg: Colors.aqiSevereSoft,
    skyTopTint: '#DFB6B6',
    skyBottomTint: '#F2D5D5',
    hazeOpacity: 0.62,
    smokeOpacity: 0.68,
    particleCount: 20,
    cloudSpeedMultiplier: 0.45,
    severityLevel: 6,
    pulseAlert: true,
    shortAdvice: 'Health alert: stay indoors with air filtration',
    emoji: '🚨',
  },
  Unavailable: {
    color: Colors.aqiUnavailable,
    softBg: Colors.aqiUnavailableSoft,
    skyTopTint: '#DCEEFF',
    skyBottomTint: '#EAF4FF',
    hazeOpacity: 0.0,
    smokeOpacity: 0.0,
    particleCount: 0,
    cloudSpeedMultiplier: 1.0,
    severityLevel: 0,
    pulseAlert: false,
    shortAdvice: 'Monitoring data unavailable for this timestamp',
    emoji: 'ℹ️',
  },
};

export function normalizeAQICategory(
  score?: number | null,
  backendCategory?: string | null
): AQICategoryName {
  if (backendCategory) {
    const c = backendCategory.trim().toLowerCase();
    if (c === 'good') return 'Good';
    if (c === 'satisfactory') return 'Satisfactory';
    if (c === 'moderate') return 'Moderate';
    if (c === 'poor') return 'Poor';
    if (c === 'very poor') return 'Very Poor';
    if (c === 'severe') return 'Severe';
  }

  if (score === null || score === undefined || isNaN(score)) {
    return 'Unavailable';
  }

  if (score <= 50) return 'Good';
  if (score <= 100) return 'Satisfactory';
  if (score <= 200) return 'Moderate';
  if (score <= 300) return 'Poor';
  if (score <= 400) return 'Very Poor';
  return 'Severe';
}

export function getAQIMeta(
  score?: number | null,
  backendCategory?: string | null
): AQIMeta {
  const category = normalizeAQICategory(score, backendCategory);
  return {
    category,
    ...CATEGORY_CONFIG[category],
  };
}
