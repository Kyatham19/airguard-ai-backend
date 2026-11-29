"""
Data Service Layer for Hyderabad Air Quality Intelligence Platform.
Handles loading, caching, temporal indexing, spatial joins, rolling averages,
and data quality validation across citywide and station-level observations.
"""

from typing import Dict, List, Optional, Tuple, Any
from pathlib import Path
import numpy as np
import pandas as pd

from src.stations import STATIONS_CATALOG, find_nearest_stations
from src.aqi import compute_official_cpcb_aqi, get_aqi_category_info, calculate_sub_index

project_dir = Path(__file__).resolve().parent.parent


def get_data_paths() -> Tuple[Path, Path]:
    """Resolves citywide and station CSV paths."""
    candidates_city = [
        project_dir / "data" / "processed" / "hyderabad_hourly_citywide_six_pollutants.csv",
        Path("qubit_air/data/processed/hyderabad_hourly_citywide_six_pollutants.csv"),
        Path("data/processed/hyderabad_hourly_citywide_six_pollutants.csv")
    ]
    candidates_station = [
        project_dir / "data" / "processed" / "hyderabad_hourly_station_level_six_pollutants.csv",
        Path("qubit_air/data/processed/hyderabad_hourly_station_level_six_pollutants.csv"),
        Path("data/processed/hyderabad_hourly_station_level_six_pollutants.csv")
    ]

    city_path = next((c for c in candidates_city if c.exists()), None)
    station_path = next((c for c in candidates_station if c.exists()), None)

    if not city_path or not station_path:
        raise FileNotFoundError("Could not locate processed citywide or station-level CSV files.")

    return city_path, station_path


class AirQualityDataService:
    """Singleton-style data service for air pollution platform."""

    def __init__(self):
        city_path, station_path = get_data_paths()
        
        # Load citywide data
        self.df_city = pd.read_csv(city_path)
        self.df_city['dt'] = pd.to_datetime(self.df_city['hour_ending'])
        self.df_city = self.df_city.set_index('dt').sort_index()

        # Reindex citywide to exact 1-hour grid
        full_idx = pd.date_range(start=self.df_city.index.min(), end=self.df_city.index.max(), freq='h')
        self.df_city_aligned = self.df_city.reindex(full_idx)

        # Standardize citywide column names
        self.city_pollutant_map = {
            "PM2.5": "PM2.5_city_avg",
            "PM10": "PM10_city_avg",
            "NO2": "NO2_city_avg",
            "SO2": "SO2_city_avg",
            "CO": "CO_city_avg",
            "O3": "O3_city_avg"
        }

        # Load station-level data
        self.df_station = pd.read_csv(station_path)
        self.df_station['dt'] = pd.to_datetime(self.df_station['hour_ending'])
        self.df_station = self.df_station.sort_values(['station', 'dt']).reset_index(drop=True)

        # Index station records for fast slicing
        self.station_names = sorted(self.df_station['station'].unique().tolist())
        self.min_date = self.df_city_aligned.index.min()
        self.max_date = self.df_city_aligned.index.max()

    def get_date_bounds(self) -> Tuple[pd.Timestamp, pd.Timestamp]:
        """Returns min and max timestamps available in the historical dataset."""
        return self.min_date, self.max_date

    def get_snapshot(self, selected_dt: pd.Timestamp, location: str) -> Dict[str, Any]:
        """
        Retrieves instantaneous and rolling 24h/8h averaged pollutants and AQI for a location.
        location can be 'All Hyderabad (Citywide Average)' or a station name.
        """
        is_citywide = (location == "All Hyderabad (Citywide Average)") or (location not in self.station_names)

        if is_citywide:
            station_info = {
                "station_name": "All Hyderabad (Citywide Average)",
                "display_name": "All Hyderabad (14 CAAQMS Stations Combined Average)",
                "zone": "Greater Hyderabad Municipal Corporation (GHMC)",
                "area_type": "Metropolitan Composite Average",
                "latitude": 17.4300,
                "longitude": 78.4300,
                "operating_agency": "TSPCB / CPCB Network"
            }
            # Slice citywide up to selected_dt
            window_24h = self.df_city_aligned.loc[:selected_dt].tail(24)
            window_8h = self.df_city_aligned.loc[:selected_dt].tail(8)

            # Instantaneous values at selected_dt
            instant_pollutants = {}
            if selected_dt in self.df_city_aligned.index:
                row = self.df_city_aligned.loc[selected_dt]
                for p_std, p_col in self.city_pollutant_map.items():
                    val = row.get(p_col)
                    instant_pollutants[p_std] = float(val) if pd.notna(val) else None
            else:
                for p_std in self.city_pollutant_map:
                    instant_pollutants[p_std] = None

            # Compute official rolling averages
            averaged_pollutants = {}
            # 24h rolling average for PM2.5, PM10, NO2, SO2
            for p_std in ["PM2.5", "PM10", "NO2", "SO2"]:
                p_col = self.city_pollutant_map[p_std]
                series = window_24h[p_col].dropna()
                # CPCB requirement: at least 16 hours valid in 24h window
                if len(series) >= 16:
                    averaged_pollutants[p_std] = round(float(series.mean()), 2)
                elif len(series) > 0:
                    averaged_pollutants[p_std] = round(float(series.mean()), 2)
                else:
                    averaged_pollutants[p_std] = None

            # 8h rolling average for CO, O3
            for p_std in ["CO", "O3"]:
                p_col = self.city_pollutant_map[p_std]
                series = window_8h[p_col].dropna()
                # CPCB requirement: at least 6 hours valid in 8h window
                if len(series) >= 6:
                    averaged_pollutants[p_std] = round(float(series.mean()), 2)
                elif len(series) > 0:
                    averaged_pollutants[p_std] = round(float(series.mean()), 2)
                else:
                    averaged_pollutants[p_std] = None

            has_sufficient_24h = (
                len(window_24h) >= 16 and
                all(averaged_pollutants.get(p) is not None for p in ["PM2.5", "PM10"])
            )

        else:
            station_info = STATIONS_CATALOG.get(location, {
                "station_name": location,
                "display_name": location,
                "zone": "Hyderabad",
                "area_type": "Ambient Monitoring Site",
                "latitude": 17.4300,
                "longitude": 78.4300,
                "operating_agency": "TSPCB"
            })
            # Slice station records
            st_data = self.df_station[self.df_station['station'] == location].set_index('dt').sort_index()
            # Align station to hourly grid
            st_data_aligned = st_data.reindex(self.df_city_aligned.index)

            window_24h = st_data_aligned.loc[:selected_dt].tail(24)
            window_8h = st_data_aligned.loc[:selected_dt].tail(8)

            instant_pollutants = {}
            if selected_dt in st_data_aligned.index:
                row = st_data_aligned.loc[selected_dt]
                for p in ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3"]:
                    val = row.get(p)
                    instant_pollutants[p] = float(val) if pd.notna(val) else None
            else:
                for p in ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3"]:
                    instant_pollutants[p] = None

            # Averaged pollutants
            averaged_pollutants = {}
            for p in ["PM2.5", "PM10", "NO2", "SO2"]:
                if p in window_24h.columns:
                    s = window_24h[p].dropna()
                    averaged_pollutants[p] = round(float(s.mean()), 2) if len(s) >= 14 else None
                else:
                    averaged_pollutants[p] = None

            for p in ["CO", "O3"]:
                if p in window_8h.columns:
                    s = window_8h[p].dropna()
                    averaged_pollutants[p] = round(float(s.mean()), 2) if len(s) >= 5 else None
                else:
                    averaged_pollutants[p] = None

            has_sufficient_24h = (
                all(averaged_pollutants.get(p) is not None for p in ["PM2.5", "PM10"])
            )

        # Compute AQI using averaged data if sufficient, else instantaneous
        if has_sufficient_24h:
            aqi_res = compute_official_cpcb_aqi(
                averaged_pollutants,
                is_standard_averaged=True,
                averaging_notes="Trailing 24h (PM2.5, PM10, NO2, SO2) & 8h (CO, O3) averages."
            )
        else:
            aqi_res = compute_official_cpcb_aqi(
                instant_pollutants,
                is_standard_averaged=False,
                averaging_notes="Instantaneous 1-hour readings due to partial historical window."
            )

        return {
            "selected_dt": selected_dt,
            "location_name": location,
            "is_citywide": is_citywide,
            "station_info": station_info,
            "instant_pollutants": instant_pollutants,
            "averaged_pollutants": averaged_pollutants,
            "aqi_result": aqi_res
        }

    def get_hotspot_rankings(self, selected_dt: pd.Timestamp) -> pd.DataFrame:
        """
        Computes pollution and AQI across all 14 monitoring stations for the selected timestamp.
        Returns a DataFrame sorted from highest pollution (hotspots) to lowest.
        """
        rows = []
        # Filter station records for this exact timestamp
        snap = self.df_station[self.df_station['dt'] == selected_dt]
        st_lookup = {r['station']: r for _, r in snap.iterrows()}

        for s_name, s_meta in STATIONS_CATALOG.items():
            st_row = st_lookup.get(s_name)
            pollutants = {}
            if st_row is not None:
                for p in ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3"]:
                    val = st_row.get(p)
                    pollutants[p] = float(val) if pd.notna(val) else None
            else:
                for p in ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3"]:
                    pollutants[p] = None

            # Compute estimated instantaneous AQI for ranking
            aqi_eval = compute_official_cpcb_aqi(pollutants, is_standard_averaged=False)
            aqi_score = aqi_eval["aqi"] if aqi_eval["aqi"] is not None else 0.0

            pm25_val = pollutants.get("PM2.5")
            pm10_val = pollutants.get("PM10")

            rows.append({
                "station_name": s_name,
                "display_name": s_meta["display_name"],
                "latitude": s_meta["latitude"],
                "longitude": s_meta["longitude"],
                "zone": s_meta["zone"],
                "area_type": s_meta["area_type"],
                "PM2.5": pm25_val,
                "PM10": pm10_val,
                "NO2": pollutants.get("NO2"),
                "SO2": pollutants.get("SO2"),
                "CO": pollutants.get("CO"),
                "O3": pollutants.get("O3"),
                "AQI": aqi_score if aqi_eval["is_sufficient"] else None,
                "category": aqi_eval["category"],
                "category_color": aqi_eval["category_info"]["color"],
                "prominent_pollutant": aqi_eval["prominent_pollutant"],
                "is_monitored": any(v is not None for v in pollutants.values())
            })

        df_hotspots = pd.DataFrame(rows)
        # Sort by AQI (descending) or PM2.5 if AQI is unavailable
        df_hotspots["sort_val"] = df_hotspots["AQI"].fillna(df_hotspots["PM2.5"].fillna(-1))
        df_hotspots = df_hotspots.sort_values("sort_val", ascending=False).reset_index(drop=True)
        df_hotspots["rank"] = range(1, len(df_hotspots) + 1)
        return df_hotspots

    def get_timeseries_history(self, location: str, end_dt: pd.Timestamp, hours: int = 168) -> pd.DataFrame:
        """
        Retrieves trailing 'hours' of hourly multi-pollutant data up to end_dt.
        """
        start_dt = end_dt - pd.Timedelta(hours=hours)

        if location == "All Hyderabad (Citywide Average)" or location not in self.station_names:
            sub = self.df_city_aligned.loc[start_dt:end_dt].copy()
            clean = pd.DataFrame(index=sub.index)
            clean["PM2.5"] = sub["PM2.5_city_avg"]
            clean["PM10"] = sub["PM10_city_avg"]
            clean["NO2"] = sub["NO2_city_avg"]
            clean["SO2"] = sub["SO2_city_avg"]
            clean["CO"] = sub["CO_city_avg"]
            clean["O3"] = sub["O3_city_avg"]
            return clean
        else:
            st_data = self.df_station[self.df_station['station'] == location].set_index('dt').sort_index()
            st_aligned = st_data.reindex(pd.date_range(start_dt, end_dt, freq='h'))
            clean = pd.DataFrame(index=st_aligned.index)
            for p in ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3"]:
                clean[p] = st_aligned[p] if p in st_aligned.columns else np.nan
            return clean
