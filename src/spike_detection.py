"""
Abnormal Air Pollution Spike Detection Engine for Hyderabad CAAQMS Stations.

Detects acute localized pollution surges by evaluating instantaneous readings against
station-specific 72-hour moving baselines and statistical standard deviations.
"""

from typing import Dict, List, Any
import numpy as np
import pandas as pd


def detect_station_spikes(
    df_station_history: pd.DataFrame,
    current_pollutants: Dict[str, float],
    station_name: str
) -> List[Dict[str, Any]]:
    """
    Evaluates whether current pollutant concentrations constitute an anomalous spike.
    """
    spikes = []
    if df_station_history is None or df_station_history.empty or len(df_station_history) < 12:
        return spikes

    pollutants_to_check = [
        {"key": "PM2.5", "label": "PM2.5 Particulate", "unit": "µg/m³", "rel_threshold": 1.45, "abs_min": 45.0},
        {"key": "PM10", "label": "PM10 Coarse Dust", "unit": "µg/m³", "rel_threshold": 1.50, "abs_min": 110.0},
        {"key": "SO2", "label": "SO₂ Industrial Gas", "unit": "µg/m³", "rel_threshold": 1.80, "abs_min": 16.0},
        {"key": "NO2", "label": "NO₂ Combustion Gas", "unit": "µg/m³", "rel_threshold": 1.60, "abs_min": 45.0}
    ]

    for p_info in pollutants_to_check:
        key = p_info["key"]
        curr_val = current_pollutants.get(key)
        if curr_val is None or np.isnan(curr_val) or curr_val < p_info["abs_min"]:
            continue

        if key in df_station_history.columns:
            series = df_station_history[key].dropna()
            if len(series) >= 12:
                baseline_mean = float(series.mean())
                baseline_std = float(series.std()) if float(series.std()) > 0 else 1.0

                z_score = (curr_val - baseline_mean) / baseline_std
                rel_increase = curr_val / max(1.0, baseline_mean)

                if (rel_increase >= p_info["rel_threshold"] and z_score >= 1.8) or (curr_val >= p_info["abs_min"] * 1.5):
                    severity = "Critical Spike" if z_score >= 2.5 or rel_increase >= 2.0 else "Elevated Surge"
                    spikes.append({
                        "pollutant": key,
                        "label": p_info["label"],
                        "current_value": round(curr_val, 1),
                        "baseline_mean": round(baseline_mean, 1),
                        "unit": p_info["unit"],
                        "excess_pct": round((rel_increase - 1.0) * 100, 1),
                        "z_score": round(z_score, 2),
                        "severity": severity,
                        "station": station_name
                    })

    return spikes


def scan_citywide_spikes(data_service, selected_dt: pd.Timestamp) -> List[Dict[str, Any]]:
    """
    Scans all 14 stations at selected_dt to flag which stations are experiencing episodic spikes.
    """
    all_spikes = []
    snap_data = data_service.df_station[data_service.df_station['dt'] == selected_dt]
    lookup = {r['station']: r for _, r in snap_data.iterrows()}

    for station in data_service.station_names:
        st_row = lookup.get(station)
        if st_row is None:
            continue

        current_vals = {
            "PM2.5": st_row.get("PM2.5"),
            "PM10": st_row.get("PM10"),
            "NO2": st_row.get("NO2"),
            "SO2": st_row.get("SO2")
        }

        # Retrieve trailing 48 hours for this station
        hist_df = data_service.get_timeseries_history(station, selected_dt, hours=48)
        spikes = detect_station_spikes(hist_df, current_vals, station)
        all_spikes.extend(spikes)

    return all_spikes
