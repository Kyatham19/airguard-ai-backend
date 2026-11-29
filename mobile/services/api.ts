/**
 * AirGuard AI Mobile API Service Client.
 * Handles HTTP requests to the FastAPI backend over Wi-Fi.
 */

import { DEFAULT_API_BASE_URL } from '../constants/config';
import {
  SystemHealth,
  LocationsResponse,
  AirQualityResponse,
  HotspotsResponse,
  ForecastResponse,
  SourceAnalysisResponse,
  RecommendationsResponse,
  SpikesResponse,
  SimulationPayload,
  SimulationResponse,
} from '../types/api';

// Configurable API base URL (can be customized via settings in app)
let currentBaseUrl = DEFAULT_API_BASE_URL;

export function setApiBaseUrl(url: string) {
  currentBaseUrl = url.replace(/\/+$/, '');
}

export function getApiBaseUrl(): string {
  return currentBaseUrl;
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${currentBaseUrl}${endpoint}`;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90000); // 90s timeout for Render Free cold starts

    const response = await fetch(url, {
      ...options,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      let errorMsg = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.detail) errorMsg = errorJson.detail;
      } catch {}
      throw new Error(errorMsg);
    }

    return (await response.json()) as T;
  } catch (error: any) {
    if (error.name === 'AbortError') {
      throw new Error(`Connection to backend timed out after 90s at ${url}. The Render Free server may still be waking up—please try again.`);
    }
    throw new Error(error.message || `Failed to connect to AirGuard backend at ${url}`);
  }
}

export const ApiService = {
  getHealth: () => request<SystemHealth>('/api/health'),

  getLocations: () => request<LocationsResponse>('/api/locations'),

  getAirQuality: (date: string, hour: number, location: string) =>
    request<AirQualityResponse>(
      `/api/air-quality?date=${encodeURIComponent(date)}&hour=${hour}&location=${encodeURIComponent(location)}`
    ),

  getHotspots: (date: string, hour: number) =>
    request<HotspotsResponse>(`/api/hotspots?date=${encodeURIComponent(date)}&hour=${hour}`),

  getForecast: (date: string, hour: number, location: string) =>
    request<ForecastResponse>(
      `/api/forecast?date=${encodeURIComponent(date)}&hour=${hour}&location=${encodeURIComponent(location)}`
    ),

  getSourceAnalysis: (date: string, hour: number, location: string) =>
    request<SourceAnalysisResponse>(
      `/api/source-analysis?date=${encodeURIComponent(date)}&hour=${hour}&location=${encodeURIComponent(location)}`
    ),

  getRecommendations: (date: string, hour: number, location: string) =>
    request<RecommendationsResponse>(
      `/api/recommendations?date=${encodeURIComponent(date)}&hour=${hour}&location=${encodeURIComponent(location)}`
    ),

  getSpikes: (date: string, hour: number) =>
    request<SpikesResponse>(`/api/spikes?date=${encodeURIComponent(date)}&hour=${hour}`),

  simulateMitigation: (payload: SimulationPayload) =>
    request<SimulationResponse>('/api/mitigation-simulation', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
