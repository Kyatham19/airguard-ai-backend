/**
 * API Configuration for AirGuard AI Mobile Frontend.
 * Communicates with the deployed Python FastAPI backend over HTTPS.
 */

// Production Render HTTPS API URL
export const DEFAULT_API_BASE_URL = 'https://airguard-ai-api.onrender.com';

export const APP_CONFIG = {
  appName: 'AirGuard AI',
  city: 'Hyderabad',
  coverageLabel: 'Nov 29, 2025 – Nov 28, 2026',
  defaultDate: '2026-01-31',
  defaultHour: 8,
  defaultLocation: 'Kukatpally',
  hyderabadCoordinates: {
    latitude: 17.4300,
    longitude: 78.4300,
    latitudeDelta: 0.28,
    longitudeDelta: 0.28,
  }
};
