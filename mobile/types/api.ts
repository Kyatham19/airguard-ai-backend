/**
 * TypeScript Type Definitions for AirGuard AI Mobile API
 */

export interface SystemHealth {
  status: string;
  system: string;
  stations_count: number;
  data_coverage: {
    start: string;
    end: string;
    total_hours: number;
  };
  archive_label: string;
}

export interface Locality {
  name: string;
  latitude: number;
  longitude: number;
  nearest_station: string;
  distance_km: number;
}

export interface StationSummary {
  name: string;
  display_name: string;
  latitude: number;
  longitude: number;
  zone: string;
  area_type: string;
}

export interface LocationsResponse {
  citywide_option: string;
  localities: Locality[];
  stations: StationSummary[];
}

export interface AQIResult {
  score: number | null;
  category: string;
  color: string;
  bg_color: string;
  prominent_pollutant: string;
  status_display: string;
  is_official: boolean;
  health_statement: string;
  precaution: string;
  plain_language_summary: string;
  sub_indices: Record<string, number | null>;
  disclaimer: string;
}

export interface PollutantValues {
  PM25?: number | null;
  'PM2.5'?: number | null;
  PM10?: number | null;
  NO2?: number | null;
  SO2?: number | null;
  CO?: number | null;
  O3?: number | null;
  [key: string]: number | null | undefined;
}

export interface AirQualityResponse {
  timestamp: string;
  timestamp_display: string;
  requested_location: string;
  resolved_station: string;
  is_citywide: boolean;
  locality_context: {
    locality_name: string | null;
    distance_km: number | null;
    note: string;
  };
  station_info: {
    station_name: string;
    display_name: string;
    zone: string;
    area_type: string;
    latitude: number;
    longitude: number;
    operating_agency: string;
    environment_context?: string;
  };
  aqi: AQIResult;
  pollutants: {
    instantaneous: PollutantValues;
    rolling_averaged: PollutantValues;
  };
}

export interface HotspotStation {
  rank: number;
  station_id: string;
  station_name: string;
  display_name: string;
  latitude: number;
  longitude: number;
  zone: string;
  area_type: string;
  aqi: number | null;
  category: string;
  category_color: string;
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  so2: number | null;
  co: number | null;
  o3: number | null;
  prominent_pollutant: string | null;
  is_monitored: boolean;
}

export interface HotspotsResponse {
  timestamp: string;
  hotspots_count: number;
  rankings: HotspotStation[];
}

export interface HourlyForecastItem {
  horizon: string;
  hour_step: number;
  forecast_time: string;
  forecast_time_display: string;
  predicted_pm25: number;
  predicted_category: string;
  category_color: string;
  actual_pm25: number | null;
  has_actual: boolean;
}

export interface ForecastResponse {
  timestamp: string;
  station_name: string;
  current_pm25: number;
  mean_24h_predicted: number;
  max_24h_predicted: number;
  min_24h_predicted: number;
  trend: 'Improving' | 'Stable' | 'Worsening';
  trend_desc: string;
  evaluation: {
    has_ground_truth: boolean;
    actuals_count: number;
    mae_vs_actual: number | null;
    rmse_vs_actual: number | null;
  };
  hourly_forecast: HourlyForecastItem[];
}

export interface SourceContributor {
  source: string;
  confidence: 'High' | 'Moderate' | 'Low';
  evidence: string[];
  mechanism: string;
}

export interface SourceAnalysisResponse {
  timestamp: string;
  station_name: string;
  coarse_fine_ratio: number;
  dominant_contributors: SourceContributor[];
  disclaimer: string;
}

export interface CitizenGuidanceItem {
  activity: string;
  status: string;
  color: string;
  desc: string;
}

export interface RecommendationsResponse {
  timestamp: string;
  station_name: string;
  aqi_category: string;
  citizen_health_guidance: CitizenGuidanceItem[];
  authority_mitigation_actions: {
    regulatory_and_municipal: string[];
    traffic_management: string[];
    industrial_surveillance: string[];
    public_health_advisory: string[];
  };
}

export interface SpikeAlert {
  pollutant: string;
  label: string;
  current_value: number;
  baseline_mean: number;
  unit: string;
  excess_pct: number;
  z_score: number;
  severity: string;
  station: string;
}

export interface SpikesResponse {
  timestamp: string;
  spikes_count: number;
  spikes: SpikeAlert[];
}

export interface SimulationPayload {
  date: string;
  hour: number;
  location?: string;
  traffic_reduction_pct: number;
  dust_suppression_pct: number;
  industrial_abatement_pct: number;
}

export interface SimulationResponse {
  location: string;
  timestamp: string;
  interventions: {
    traffic_reduction_pct: number;
    dust_suppression_pct: number;
    industrial_abatement_pct: number;
  };
  baseline: {
    pollutants: PollutantValues;
    aqi: number;
    category: string;
    category_color: string;
    prominent_pollutant: string;
  };
  simulated: {
    pollutants: PollutantValues;
    aqi: number;
    category: string;
    category_color: string;
    prominent_pollutant: string;
  };
  impact: {
    aqi_reduction: number;
    aqi_reduction_pct: number;
    pm25_reduction: number;
    pm10_reduction: number;
    category_improved: boolean;
  };
  disclaimer: string;
}
