import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { AccessibilityInfo, InteractionManager } from 'react-native';
import { APP_CONFIG } from '../constants/config';
import { ApiService, getApiBaseUrl, setApiBaseUrl } from '../services/api';
import {
  AirQualityResponse,
  ForecastResponse,
  HotspotsResponse,
  LocationsResponse,
  RecommendationsResponse,
  SourceAnalysisResponse,
  SpikesResponse,
  SystemHealth,
} from '../types/api';

export type PortalMode = 'citizen' | 'authority';

interface AirGuardContextValue {
  selectedDate: string;
  selectedHour: number;
  selectedLocation: string;
  portalMode: PortalMode;
  highAqiAlertsEnabled: boolean;
  reduceMotion: boolean;
  apiBaseUrl: string;

  setSelectedDate: (d: string) => void;
  setSelectedHour: (h: number) => void;
  setSelectedLocation: (loc: string) => void;
  setPortalMode: (m: PortalMode) => void;
  setHighAqiAlertsEnabled: (v: boolean) => void;
  updateApiUrl: (url: string) => Promise<boolean>;

  health: SystemHealth | null;
  locations: LocationsResponse | null;
  airQuality: AirQualityResponse | null;
  hotspots: HotspotsResponse | null;
  forecast: ForecastResponse | null;
  sourceAnalysis: SourceAnalysisResponse | null;
  recommendations: RecommendationsResponse | null;
  spikes: SpikesResponse | null;

  loading: boolean;
  refreshing: boolean;
  error: string | null;
  isOffline: boolean;
  lastFetchedAt: string | null;
  refreshAll: (isManualRefresh?: boolean) => Promise<void>;
}

const AirGuardContext = createContext<AirGuardContextValue | undefined>(undefined);

export const AirGuardProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(APP_CONFIG.defaultDate);
  const [selectedHour, setSelectedHour] = useState<number>(APP_CONFIG.defaultHour);
  const [selectedLocation, setSelectedLocation] = useState<string>(
    APP_CONFIG.defaultLocation
  );
  const [portalMode, setPortalMode] = useState<PortalMode>('citizen');
  const [highAqiAlertsEnabled, setHighAqiAlertsEnabled] = useState<boolean>(true);
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);
  const [apiBaseUrl, setLocalApiUrl] = useState<string>(getApiBaseUrl());

  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [locations, setLocations] = useState<LocationsResponse | null>(null);
  const [airQuality, setAirQuality] = useState<AirQualityResponse | null>(null);
  const [hotspots, setHotspots] = useState<HotspotsResponse | null>(null);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [sourceAnalysis, setSourceAnalysis] =
    useState<SourceAnalysisResponse | null>(null);
  const [recommendations, setRecommendations] =
    useState<RecommendationsResponse | null>(null);
  const [spikes, setSpikes] = useState<SpikesResponse | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [lastFetchedAt, setLastFetchedAt] = useState<string | null>(null);

  const requestSeqRef = useRef<number>(0);
  const hasMetadataRef = useRef<boolean>(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion
    );
    return () => sub.remove();
  }, []);

  const refreshAll = useCallback(
    async (isManualRefresh = false) => {
      const seq = ++requestSeqRef.current;

      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      setIsOffline(false);

      try {
        // Stage 1: Fetch core Home Dashboard data first (avoids overloading Render Free 1 worker)
        const stage1 = await Promise.allSettled([
          ApiService.getAirQuality(selectedDate, selectedHour, selectedLocation),
          ApiService.getHotspots(selectedDate, selectedHour),
          hasMetadataRef.current ? Promise.resolve(null) : ApiService.getLocations(),
        ]);

        if (seq !== requestSeqRef.current) return;

        const [aqResult, hsResult, locResult] = stage1;

        if (aqResult.status === 'fulfilled') {
          setAirQuality(aqResult.value);
        }
        if (hsResult.status === 'fulfilled') {
          setHotspots(hsResult.value);
        }
        if (locResult.status === 'fulfilled' && locResult.value) {
          setLocations(locResult.value);
          hasMetadataRef.current = true;
        }

        if (aqResult.status === 'rejected' && hsResult.status === 'rejected') {
          const reason = aqResult.reason?.message || 'Unable to reach AirGuard AI server.';
          setError(reason);
          setIsOffline(true);
        } else {
          const now = new Date();
          setLastFetchedAt(
            now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          );
        }

        // Unblock Home UI immediately after Stage 1 settles
        setLoading(false);
        setRefreshing(false);

        // Stage 2: Fetch forecast, insights, recommendations, spikes, and health asynchronously
        const stage2 = await Promise.allSettled([
          ApiService.getForecast(selectedDate, selectedHour, selectedLocation),
          ApiService.getSourceAnalysis(selectedDate, selectedHour, selectedLocation),
          ApiService.getRecommendations(selectedDate, selectedHour, selectedLocation),
          ApiService.getSpikes(selectedDate, selectedHour),
          ApiService.getHealth(),
        ]);

        if (seq !== requestSeqRef.current) return;

        const [fcRes, saRes, recRes, spRes, hRes] = stage2;
        if (fcRes.status === 'fulfilled') setForecast(fcRes.value);
        if (saRes.status === 'fulfilled') setSourceAnalysis(saRes.value);
        if (recRes.status === 'fulfilled') setRecommendations(recRes.value);
        if (spRes.status === 'fulfilled') setSpikes(spRes.value);
        if (hRes.status === 'fulfilled') setHealth(hRes.value);
      } catch (err: any) {
        if (seq !== requestSeqRef.current) return;
        setError(err?.message || 'Unable to reach AirGuard AI server.');
        setIsOffline(true);
        setLoading(false);
        setRefreshing(false);
      }
    },
    [selectedDate, selectedHour, selectedLocation]
  );

  // Defer initial network requests until after initial UI interaction/render completes
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      refreshAll(false);
    });
    return () => task.cancel();
  }, [refreshAll]);

  const updateApiUrl = async (url: string): Promise<boolean> => {
    const cleaned = url.trim().replace(/\/+$/, '');
    if (!cleaned) return false;
    setApiBaseUrl(cleaned);
    setLocalApiUrl(cleaned);
    hasMetadataRef.current = false;
    try {
      const h = await ApiService.getHealth();
      setHealth(h);
      setIsOffline(false);
      await refreshAll(false);
      return h.status === 'healthy';
    } catch {
      setIsOffline(true);
      return false;
    }
  };

  return (
    <AirGuardContext.Provider
      value={{
        selectedDate,
        selectedHour,
        selectedLocation,
        portalMode,
        highAqiAlertsEnabled,
        reduceMotion,
        apiBaseUrl,
        setSelectedDate,
        setSelectedHour,
        setSelectedLocation,
        setPortalMode,
        setHighAqiAlertsEnabled,
        updateApiUrl,
        health,
        locations,
        airQuality,
        hotspots,
        forecast,
        sourceAnalysis,
        recommendations,
        spikes,
        loading,
        refreshing,
        error,
        isOffline,
        lastFetchedAt,
        refreshAll,
      }}
    >
      {children}
    </AirGuardContext.Provider>
  );
};

export function useAirGuard(): AirGuardContextValue {
  const ctx = useContext(AirGuardContext);
  if (!ctx) {
    throw new Error('useAirGuard must be used inside AirGuardProvider');
  }
  return ctx;
}
