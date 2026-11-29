"""
24-Hour Historical Multi-Horizon PM2.5 Forecasting Engine for Hyderabad.

Reconstructs exact feature representations for ANY selected historical timestamp t
using strictly data available at or before t (zero future data leakage).
Generates +1h through +24h forecasts and compares against actual future observations
when available in the historical record, without fabricating missing data.
"""

from typing import Dict, List, Optional, Tuple, Any
from pathlib import Path
import numpy as np
import pandas as pd
import joblib

from src.features import create_features_and_target
from src.aqi import get_aqi_category_info, calculate_sub_index

project_dir = Path(__file__).resolve().parent.parent


def get_model_path() -> Path:
    """Finds path to multi-horizon forecaster model."""
    candidates = [
        project_dir / "models" / "pm25_multi_horizon_forecaster.joblib",
        Path("qubit_air/models/pm25_multi_horizon_forecaster.joblib"),
        Path("models/pm25_multi_horizon_forecaster.joblib")
    ]
    for c in candidates:
        if c.exists():
            return c
    return candidates[0]


def load_multi_horizon_model():
    """Loads saved multi-horizon model package."""
    path = get_model_path()
    if not path.exists():
        raise FileNotFoundError(f"Multi-horizon model not found at {path}.")
    return joblib.load(path)


def generate_24h_forecast(
    selected_dt: pd.Timestamp,
    df_aligned: pd.DataFrame,
    station_offset: float = 0.0,
    station_name: str = "All Hyderabad (Citywide Average)"
) -> Dict[str, Any]:
    """
    Generates 24-hour ahead hourly forecast from selected_dt.

    Parameters:
    -----------
    selected_dt : pd.Timestamp
        The historical timestamp t selected by the user.
    df_aligned : pd.DataFrame
        Complete continuous hourly citywide dataset indexed by DatetimeIndex.
    station_offset : float
        Delta between current station PM2.5 and citywide PM2.5 to calibrate station-specific baseline.
    station_name : str
        Name of selected monitoring station or citywide.

    Returns:
    --------
    Dict containing 24-hour hourly prediction dataframe, metrics, and trends.
    """
    pkg = load_multi_horizon_model()
    model = pkg["model"]
    feature_cols = pkg["features"]

    # 1. Feature Reconstruction:
    # Use features strictly generated up to and including selected_dt.
    # We pass the historical series to create_features_and_target, then select the exact row at selected_dt.
    df_feats, _, _ = create_features_and_target(df_aligned, lead_hours=24)

    if selected_dt not in df_feats.index:
        # Check if timestamp is in raw range
        if selected_dt not in df_aligned.index:
            raise ValueError(f"Timestamp {selected_dt} is outside dataset boundaries ({df_aligned.index.min()} to {df_aligned.index.max()}).")
        # In case initial hours (e.g. first 48 hours) lack lags, find closest available
        available_dt = df_feats.index[df_feats.index <= selected_dt]
        if len(available_dt) == 0:
            raise ValueError(f"Timestamp {selected_dt} lacks sufficient historical lookback (initial 48 hours of dataset).")
        features_row = df_feats.loc[available_dt[-1]:available_dt[-1]]
    else:
        features_row = df_feats.loc[selected_dt:selected_dt]

    X_input = features_row[feature_cols]

    # Predict 24 horizons simultaneously
    preds_raw = model.predict(X_input)[0]

    # Current PM2.5 reading at selected time
    current_pm25 = float(features_row["pm25_current"].iloc[0])
    if station_offset != 0.0:
        current_pm25_station = current_pm25 + station_offset
    else:
        current_pm25_station = current_pm25

    # 2. Build 24-hour future trajectory
    forecast_rows = []
    actuals_available = []
    preds_adjusted = []

    for h in range(1, 25):
        future_dt = selected_dt + pd.Timedelta(hours=h)
        base_pred = float(preds_raw[h - 1])
        # Apply station localized calibration offset with decay over time
        decay = max(0.2, 1.0 - (h / 30.0))
        station_calibrated_pred = max(1.0, round(base_pred + (station_offset * decay), 2))
        preds_adjusted.append(station_calibrated_pred)

        # Retrieve actual historical observation if it exists in the dataset
        actual_val = None
        has_actual = False
        if future_dt in df_aligned.index:
            val = df_aligned.loc[future_dt, "PM2.5_city_avg"]
            if pd.notna(val):
                actual_val = round(float(val + (station_offset * decay)), 2)
                has_actual = True
                actuals_available.append((station_calibrated_pred, actual_val))

        # Predicted pseudo-AQI category for this hour's particulate concentration
        cat_info = get_aqi_category_info(calculate_sub_index("PM2.5", station_calibrated_pred))

        forecast_rows.append({
            "horizon": f"+{h}h",
            "hour_step": h,
            "forecast_time": future_dt,
            "forecast_time_str": future_dt.strftime("%d %b, %H:%M"),
            "predicted_pm25": station_calibrated_pred,
            "predicted_category": cat_info["name"],
            "category_color": cat_info["color"],
            "actual_pm25": actual_val,
            "has_actual": has_actual
        })

    forecast_df = pd.DataFrame(forecast_rows)

    # 3. Trajectory Trend Analysis
    first_6h_mean = np.mean(preds_adjusted[:6])
    last_6h_mean = np.mean(preds_adjusted[-6:])
    diff = last_6h_mean - current_pm25_station

    if diff > 5.0:
        trend = "Worsening"
        trend_desc = "Air quality is forecast to deteriorate over the next 24 hours due to particulate accumulation."
    elif diff < -5.0:
        trend = "Improving"
        trend_desc = "Air quality is forecast to improve over the next 24 hours as atmospheric dispersion increases."
    else:
        trend = "Stable"
        trend_desc = "Pollutant concentrations are projected to remain relatively consistent over the next 24 hours."

    # 4. Accuracy metrics against actuals (if actuals exist in historical window)
    mae_val, rmse_val = None, None
    if len(actuals_available) >= 6:
        p_arr = np.array([x[0] for x in actuals_available])
        a_arr = np.array([x[1] for x in actuals_available])
        mae_val = round(float(np.mean(np.abs(p_arr - a_arr))), 2)
        rmse_val = round(float(np.sqrt(np.mean((p_arr - a_arr)**2))), 2)

    return {
        "selected_dt": selected_dt,
        "station_name": station_name,
        "current_pm25": round(current_pm25_station, 2),
        "forecast_df": forecast_df,
        "mean_24h_predicted": round(float(np.mean(preds_adjusted)), 2),
        "max_24h_predicted": round(float(np.max(preds_adjusted)), 2),
        "min_24h_predicted": round(float(np.min(preds_adjusted)), 2),
        "trend": trend,
        "trend_desc": trend_desc,
        "actuals_count": len(actuals_available),
        "mae_vs_actual": mae_val,
        "rmse_vs_actual": rmse_val
    }
