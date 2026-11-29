"""
Feature Engineering Module for Air Quality Forecasting in Hyderabad.

Produces time-based, lag, rolling, and interaction features for 24-hour ahead PM2.5 prediction.
Adheres strictly to scientific principles:
- No data leakage: All features at time t use only data available at or before time t.
- No fabricated data: Missing hours are never synthetically imputed; missing-lag rows are dropped cleanly.
"""

from typing import List, Tuple
import numpy as np
import pandas as pd


def load_and_align_timeseries(filepath: str) -> pd.DataFrame:
    """
    Loads citywide hourly pollutant data and aligns it to a continuous hourly datetime index.
    Does NOT fabricate missing measurements (leaves missing timestamps as NaN).
    """
    df = pd.read_csv(filepath)
    df['dt'] = pd.to_datetime(df['hour_ending'])
    df = df.set_index('dt').sort_index()

    # Reindex to an exact 1-hour frequency grid spanning min and max date
    full_idx = pd.date_range(start=df.index.min(), end=df.index.max(), freq='h')
    df_aligned = df.reindex(full_idx)
    return df_aligned


def create_features_and_target(
    df: pd.DataFrame,
    lead_hours: int = 24
) -> Tuple[pd.DataFrame, List[str], str]:
    """
    Generates time-series features and the future prediction target.

    Parameters:
    -----------
    df : pd.DataFrame
        Hourly pollutant dataframe indexed by DatetimeIndex.
    lead_hours : int
        Forecast horizon in hours (default: 24 for 24-hour ahead prediction).

    Returns:
    --------
    df_clean : pd.DataFrame
        Processed dataframe with features and target, rows with NaNs dropped.
    feature_cols : List[str]
        List of predictor feature names.
    target_col : str
        Target column name (e.g. 'target_pm25_lead24').
    """
    data = df.copy()
    target_col = f'target_pm25_lead{lead_hours}'

    # 1. Target: PM2.5 lead_hours ahead (e.g. t+24)
    data[target_col] = data['PM2.5_city_avg'].shift(-lead_hours)

    # 2. Time-based features
    hour = data.index.hour
    dayofweek = data.index.dayofweek
    month = data.index.month

    data['hour'] = hour
    data['sin_hour'] = np.sin(2 * np.pi * hour / 24.0)
    data['cos_hour'] = np.cos(2 * np.pi * hour / 24.0)

    data['dayofweek'] = dayofweek
    data['sin_dow'] = np.sin(2 * np.pi * dayofweek / 7.0)
    data['cos_dow'] = np.cos(2 * np.pi * dayofweek / 7.0)
    data['is_weekend'] = (dayofweek >= 5).astype(int)

    data['month'] = month
    data['sin_month'] = np.sin(2 * np.pi * (month - 1) / 12.0)
    data['cos_month'] = np.cos(2 * np.pi * (month - 1) / 12.0)
    data['dayofyear'] = data.index.dayofyear

    # 3. Autoregressive Lag Features for PM2.5 (past values only)
    pm25_lags = [0, 1, 2, 3, 6, 12, 24, 48]
    for lag in pm25_lags:
        name = 'pm25_current' if lag == 0 else f'pm25_lag_{lag}h'
        data[name] = data['PM2.5_city_avg'].shift(lag)

    # 4. Multi-pollutant Lags (PM10, NO2, SO2, CO, O3)
    pollutants = {
        'PM10_city_avg': 'pm10',
        'NO2_city_avg': 'no2',
        'SO2_city_avg': 'so2',
        'CO_city_avg': 'co',
        'O3_city_avg': 'o3'
    }
    for col, prefix in pollutants.items():
        data[f'{prefix}_current'] = data[col]
        data[f'{prefix}_lag_1h'] = data[col].shift(1)
        data[f'{prefix}_lag_24h'] = data[col].shift(24)

    # 5. Rolling Window Aggregations on PM2.5 (strictly historical / backward-looking)
    # 6-hour short-term trend & volatility
    data['pm25_roll_mean_6h'] = data['PM2.5_city_avg'].rolling(window=6, closed='both').mean()
    data['pm25_roll_std_6h'] = data['PM2.5_city_avg'].rolling(window=6, closed='both').std()

    # 12-hour medium-term trend
    data['pm25_roll_mean_12h'] = data['PM2.5_city_avg'].rolling(window=12, closed='both').mean()

    # 24-hour diurnal window
    data['pm25_roll_mean_24h'] = data['PM2.5_city_avg'].rolling(window=24, closed='both').mean()
    data['pm25_roll_std_24h'] = data['PM2.5_city_avg'].rolling(window=24, closed='both').std()
    data['pm25_roll_min_24h'] = data['PM2.5_city_avg'].rolling(window=24, closed='both').min()
    data['pm25_roll_max_24h'] = data['PM2.5_city_avg'].rolling(window=24, closed='both').max()

    # 6. Particulate Ratios and Differentials
    # Fine vs coarse particulate ratio
    data['pm25_pm10_ratio'] = data['pm25_current'] / (data['pm10_current'] + 1e-5)

    # Momentum / Rate of change
    data['pm25_diff_1h'] = data['pm25_current'] - data['pm25_lag_1h']
    data['pm25_diff_24h'] = data['pm25_current'] - data['pm25_lag_24h']

    # Exclude raw target & original unshifted raw columns from feature list
    raw_pollutant_cols = list(pollutants.keys()) + ['PM2.5_city_avg', 'hour_ending']
    feature_cols = [
        col for col in data.columns
        if col not in raw_pollutant_cols and col != target_col
    ]

    # Clean missing values:
    # Strictly drops initial rows (lacks lag-48h) and final rows (lacks lead-24h target),
    # plus any missing sensor observation hours without fabricating data.
    df_clean = data.dropna(subset=feature_cols + [target_col]).copy()

    return df_clean, feature_cols, target_col
