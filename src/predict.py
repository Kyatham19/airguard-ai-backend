"""
Inference helper for 24-hour ahead PM2.5 forecasting in Hyderabad.

Loads the saved trained model and predicts PM2.5 concentration (ug/m3) 24 hours ahead
based on recent hourly observations.
"""

import os
import sys

# Silence loky warning on Windows
os.environ.setdefault("LOKY_MAX_CPU_COUNT", str(os.cpu_count() or 4))

import json
from pathlib import Path
import pandas as pd
import joblib

project_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(project_dir))

from src.features import create_features_and_target


def load_model_and_metadata(model_path: str = None, meta_path: str = None):
    """Loads saved model and metadata."""
    if model_path is None:
        model_path = project_dir / "models" / "pm25_24h_forecaster.joblib"
    if meta_path is None:
        meta_path = project_dir / "models" / "model_evaluation_report.json"

    model = joblib.load(model_path)
    with open(meta_path, "r") as f:
        meta = json.load(f)
    return model, meta


def predict_latest(data_df: pd.DataFrame, model_path: str = None, meta_path: str = None):
    """
    Given a dataframe of historical hourly observations up to the latest timestamp,
    computes features and returns the forecasted PM2.5 24 hours into the future.
    """
    model, meta = load_model_and_metadata(model_path, meta_path)
    expected_features = meta["features"]

    # Compute features
    df_clean, feat_cols, target_col = create_features_and_target(data_df, lead_hours=24)

    # For pure forecasting at time t, we can extract features at the most recent available hour
    latest_features = df_clean[expected_features].iloc[-1:]
    latest_timestamp = latest_features.index[0]
    forecast_timestamp = latest_timestamp + pd.Timedelta(hours=24)

    pred_value = float(model.predict(latest_features)[0])
    current_value = float(latest_features['pm25_current'].iloc[0])

    return {
        "as_of_time": str(latest_timestamp),
        "forecast_time": str(forecast_timestamp),
        "current_pm25": current_value,
        "predicted_pm25_24h_ahead": round(pred_value, 2),
        "delta": round(pred_value - current_value, 2)
    }


if __name__ == "__main__":
    from src.features import load_and_align_timeseries
    csv_path = project_dir / "data" / "processed" / "hyderabad_hourly_citywide_six_pollutants.csv"
    if csv_path.exists():
        df = load_and_align_timeseries(str(csv_path))
        result = predict_latest(df)
        print("\n--- Latest PM2.5 24-Hour Forecast ---")
        print(f"Observation Time: {result['as_of_time']}")
        print(f"Forecast Time:    {result['forecast_time']}")
        print(f"Current PM2.5:    {result['current_pm25']:.2f} ug/m3")
        print(f"Predicted (t+24): {result['predicted_pm25_24h_ahead']:.2f} ug/m3")
        print(f"Expected Change:  {result['delta']:+.2f} ug/m3")
