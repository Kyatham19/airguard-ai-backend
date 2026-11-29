"""
Training and Evaluation Script for 24-Hour Ahead PM2.5 Forecasting in Hyderabad.

Features:
- Chronological train/test split (no random shuffling of time-series data).
- Comparison against simple baselines (24h persistence and 24h rolling mean).
- Multi-model support: Random Forest (default), HistGradientBoosting, and XGBoost (if installed).
- Evaluation via MAE, RMSE, and R2.
- Low-memory footprint (< 150 MB RAM, fast execution suitable for 8 GB RAM laptops).
- Rigorous scientific interpretation: Feature importance reflects statistical predictive utility,
  NOT causal proof of emission sources.
"""

import os
import sys

# Set CPU count for loky to silence Windows physical core detection warning
os.environ.setdefault("LOKY_MAX_CPU_COUNT", str(os.cpu_count() or 4))

import json
import argparse
from pathlib import Path
from datetime import datetime
import numpy as np
import pandas as pd
import joblib

from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score
from sklearn.ensemble import RandomForestRegressor, HistGradientBoostingRegressor

# Add parent directory to sys.path to allow running from anywhere
current_file = Path(__file__).resolve()
project_dir = current_file.parent.parent
sys.path.insert(0, str(project_dir))

from src.features import load_and_align_timeseries, create_features_and_target


def resolve_paths(data_arg: str = None, save_arg: str = None):
    """Resolves data and model directories regardless of where the script is executed."""
    # Data path resolution
    if data_arg and os.path.exists(data_arg):
        data_path = Path(data_arg)
    else:
        candidates = [
            project_dir / "data" / "processed" / "hyderabad_hourly_citywide_six_pollutants.csv",
            Path("qubit_air/data/processed/hyderabad_hourly_citywide_six_pollutants.csv"),
            Path("data/processed/hyderabad_hourly_citywide_six_pollutants.csv")
        ]
        data_path = None
        for cand in candidates:
            if cand.exists():
                data_path = cand
                break
        if data_path is None:
            raise FileNotFoundError("Could not find hyderabad_hourly_citywide_six_pollutants.csv.")

    # Save dir resolution
    if save_arg:
        save_dir = Path(save_arg)
    else:
        save_dir = project_dir / "models"
    save_dir.mkdir(parents=True, exist_ok=True)

    return data_path, save_dir


def evaluate_predictions(y_true, y_pred, name="Model"):
    """Calculates standard regression metrics: MAE, RMSE, and R2."""
    mae = mean_absolute_error(y_true, y_pred)
    rmse = root_mean_squared_error(y_true, y_pred)
    r2 = r2_score(y_true, y_pred)
    return {
        "model_name": name,
        "mae": float(round(mae, 4)),
        "rmse": float(round(rmse, 4)),
        "r2": float(round(r2, 4))
    }


def train_and_evaluate(
    data_path: str = None,
    save_dir: str = None,
    model_type: str = "rf",
    test_size: float = 0.20,
    generate_plot: bool = True
):
    """
    Executes end-to-end training, baseline comparison, evaluation, and serialization.
    """
    resolved_data_path, resolved_save_dir = resolve_paths(data_path, save_dir)
    print("=" * 70)
    print("  HYDERABAD PM2.5 24-HOUR AHEAD FORECASTING - ML COMPONENT 1")
    print("=" * 70)
    print(f"Data file:  {resolved_data_path}")
    print(f"Save dir:   {resolved_save_dir}")
    print(f"Model type: {model_type.upper()}")
    print(f"Test size:  {test_size * 100:.1f}% (chronological out-of-time split)")

    # 1. Feature Engineering
    print("\n[1/5] Loading time-series and engineering features...")
    df_raw = load_and_align_timeseries(str(resolved_data_path))
    df_clean, feature_cols, target_col = create_features_and_target(df_raw, lead_hours=24)
    print(f"  -> Usable time-aligned samples: {len(df_clean):,}")
    print(f"  -> Extracted features count:   {len(feature_cols)}")
    print(f"  -> Forecast Target:            {target_col} (PM2.5 concentration in ug/m3)")

    # 2. Chronological Train/Test Split
    print("\n[2/5] Performing chronological train/test split (no random shuffling)...")
    split_idx = int(len(df_clean) * (1.0 - test_size))
    train_df = df_clean.iloc[:split_idx]
    test_df = df_clean.iloc[split_idx:]

    X_train = train_df[feature_cols]
    y_train = train_df[target_col]
    X_test = test_df[feature_cols]
    y_test = test_df[target_col]

    print(f"  -> Training set:   {train_df.index.min()} to {train_df.index.max()} (n={len(train_df):,})")
    print(f"  -> Evaluation set: {test_df.index.min()} to {test_df.index.max()} (n={len(test_df):,})")

    # 3. Simple Baselines
    print("\n[3/5] Evaluating simple baselines on the test set...")
    # Baseline 1: 24h Persistence (y_pred(t+24) = y(t))
    # Standard meteorological benchmark: predicting current hour's PM2.5 for tomorrow's same hour
    y_pred_base_persist = test_df['pm25_current']
    base_persist_metrics = evaluate_predictions(y_test, y_pred_base_persist, "Baseline: 24h Persistence")

    # Baseline 2: 24h Rolling Mean (y_pred(t+24) = mean(y(t-23)..y(t)))
    y_pred_base_roll = test_df['pm25_roll_mean_24h']
    base_roll_metrics = evaluate_predictions(y_test, y_pred_base_roll, "Baseline: 24h Rolling Mean")

    print(f"  -> {base_persist_metrics['model_name']:<30}: MAE = {base_persist_metrics['mae']:.2f} ug/m3 | RMSE = {base_persist_metrics['rmse']:.2f} ug/m3 | R2 = {base_persist_metrics['r2']:.3f}")
    print(f"  -> {base_roll_metrics['model_name']:<30}: MAE = {base_roll_metrics['mae']:.2f} ug/m3 | RMSE = {base_roll_metrics['rmse']:.2f} ug/m3 | R2 = {base_roll_metrics['r2']:.3f}")

    # 4. Train Selected Machine Learning Model
    print(f"\n[4/5] Training lightweight {model_type.upper()} model...")
    model = None
    feature_importances = {}

    if model_type == "rf":
        model = RandomForestRegressor(
            n_estimators=100,
            max_depth=12,
            min_samples_split=4,
            min_samples_leaf=2,
            max_features=0.8,
            random_state=42,
            n_jobs=1
        )
        model.fit(X_train, y_train)
        importances = model.feature_importances_
        for feat, imp in zip(feature_cols, importances):
            feature_importances[feat] = float(imp)

    elif model_type in ["hist_gb", "gb"]:
        model = HistGradientBoostingRegressor(
            max_iter=150,
            max_depth=8,
            learning_rate=0.05,
            min_samples_leaf=10,
            random_state=42
        )
        model.fit(X_train, y_train)
        # Permutation importance can be computed if needed, or proxy

    elif model_type == "xgboost":
        try:
            import xgboost as xgb
            model = xgb.XGBRegressor(
                n_estimators=120,
                max_depth=5,
                learning_rate=0.05,
                subsample=0.8,
                colsample_bytree=0.8,
                random_state=42,
                n_jobs=1
            )
            model.fit(X_train, y_train)
            importances = model.feature_importances_
            for feat, imp in zip(feature_cols, importances):
                feature_importances[feat] = float(imp)
        except ImportError:
            print("  [WARNING] xgboost not installed. Falling back to RandomForestRegressor.")
            model = RandomForestRegressor(
                n_estimators=100,
                max_depth=12,
                min_samples_split=4,
                min_samples_leaf=2,
                random_state=42,
                n_jobs=1
            )
            model.fit(X_train, y_train)
            for feat, imp in zip(feature_cols, model.feature_importances_):
                feature_importances[feat] = float(imp)
            model_type = "rf"
    else:
        raise ValueError(f"Unknown model_type: {model_type}. Choose 'rf', 'hist_gb', or 'xgboost'.")

    # Evaluate ML Model
    y_pred_ml = model.predict(X_test)
    ml_metrics = evaluate_predictions(y_test, y_pred_ml, f"Trained Model ({model_type.upper()})")

    mae_improvement_persist = ((base_persist_metrics['mae'] - ml_metrics['mae']) / base_persist_metrics['mae']) * 100
    rmse_improvement_persist = ((base_persist_metrics['rmse'] - ml_metrics['rmse']) / base_persist_metrics['rmse']) * 100

    print(f"\n=== MODEL EVALUATION SUMMARY ===")
    print(f"  -> Model:           {ml_metrics['model_name']}")
    print(f"  -> Test MAE:        {ml_metrics['mae']:.2f} ug/m3 (vs Baseline {base_persist_metrics['mae']:.2f}) -> {mae_improvement_persist:+.1f}% improvement")
    print(f"  -> Test RMSE:       {ml_metrics['rmse']:.2f} ug/m3 (vs Baseline {base_persist_metrics['rmse']:.2f}) -> {rmse_improvement_persist:+.1f}% improvement")
    print(f"  -> Test R2 Score:   {ml_metrics['r2']:.3f} (vs Baseline {base_persist_metrics['r2']:.3f})")

    # Print top features if available
    top_features = []
    if feature_importances:
        sorted_feats = sorted(feature_importances.items(), key=lambda x: x[1], reverse=True)
        top_features = [{"feature": k, "importance": round(v, 4)} for k, v in sorted_feats[:10]]
        print("\nTop 10 Predictive Features (by statistical tree split importance):")
        for rank, item in enumerate(top_features, 1):
            print(f"  {rank:2d}. {item['feature']:<22}: {item['importance']:.4f}")
        print("\n  [SCIENTIFIC NOTE]: Feature importances reflect empirical predictive associations")
        print("  and temporal autocorrelation in this dataset; they DO NOT prove causal pollution")
        print("  sources or physical emission origin.")

    # 5. Save Artifacts
    print(f"\n[5/5] Saving model and artifacts to {resolved_save_dir}...")
    model_save_path = resolved_save_dir / "pm25_24h_forecaster.joblib"
    joblib.dump(model, model_save_path)
    print(f"  -> Model saved:     {model_save_path}")

    # Save metadata & evaluation report
    report = {
        "task": "Hyderabad PM2.5 24-Hour Ahead Forecasting",
        "timestamp": datetime.now().isoformat(),
        "model_type": model_type,
        "dataset_path": str(resolved_data_path),
        "split_strategy": "Chronological (Out-of-Time)",
        "train_period": {
            "start": str(train_df.index.min()),
            "end": str(train_df.index.max()),
            "n_samples": len(train_df)
        },
        "test_period": {
            "start": str(test_df.index.min()),
            "end": str(test_df.index.max()),
            "n_samples": len(test_df)
        },
        "metrics": {
            "baseline_24h_persistence": base_persist_metrics,
            "baseline_24h_rolling_mean": base_roll_metrics,
            "trained_model": ml_metrics,
            "improvements_over_persistence": {
                "mae_reduction_pct": round(mae_improvement_persist, 2),
                "rmse_reduction_pct": round(rmse_improvement_persist, 2)
            }
        },
        "feature_count": len(feature_cols),
        "features": feature_cols,
        "top_features": top_features,
        "scientific_disclaimer": (
            "Feature importance scores indicate predictive utility in empirical regression trees. "
            "They measure predictive correlations and temporal dynamics, NOT causal attribution of "
            "emission sources or chemical formation mechanisms."
        )
    }

    report_save_path = resolved_save_dir / "model_evaluation_report.json"
    with open(report_save_path, "w") as f:
        json.dump(report, f, indent=2)
    print(f"  -> Metadata report: {report_save_path}")

    # Generate Performance Visualization Plot
    if generate_plot:
        try:
            import matplotlib.pyplot as plt
            plot_save_path = resolved_save_dir / "pm25_forecast_performance.png"

            fig, axes = plt.subplots(2, 2, figsize=(15, 10))
            fig.suptitle("Hyderabad Citywide PM2.5 - 24-Hour Ahead Forecast Evaluation", fontsize=14, fontweight='bold')

            # Subplot 1: Time Series Actual vs Predicted (first 300 test hours for visual clarity)
            sample_n = min(350, len(test_df))
            sample_idx = test_df.index[:sample_n]
            axes[0, 0].plot(sample_idx, y_test.iloc[:sample_n], label="Actual PM2.5 (ug/m3)", color="#1f77b4", alpha=0.8, lw=1.5)
            axes[0, 0].plot(sample_idx, y_pred_ml[:sample_n], label=f"Predicted ({model_type.upper()})", color="#ff7f0e", linestyle="--", lw=1.5)
            axes[0, 0].set_title(f"24h Ahead Forecast vs Actual (First {sample_n} Test Hours)")
            axes[0, 0].set_ylabel("PM2.5 (ug/m3)")
            axes[0, 0].legend(loc="upper right")
            axes[0, 0].grid(True, alpha=0.3)
            axes[0, 0].tick_params(axis='x', rotation=30)

            # Subplot 2: Actual vs Predicted Scatter
            axes[0, 1].scatter(y_test, y_pred_ml, alpha=0.3, s=12, color="#2ca02c")
            min_val = min(y_test.min(), y_pred_ml.min())
            max_val = max(y_test.max(), y_pred_ml.max())
            axes[0, 1].plot([min_val, max_val], [min_val, max_val], color="red", linestyle=":", label="1:1 Perfect Forecast")
            axes[0, 1].set_title(f"Scatter: Actual vs Predicted (Test Set, R2={ml_metrics['r2']:.2f})")
            axes[0, 1].set_xlabel("Actual PM2.5 (ug/m3)")
            axes[0, 1].set_ylabel("Predicted PM2.5 (ug/m3)")
            axes[0, 1].legend()
            axes[0, 1].grid(True, alpha=0.3)

            # Subplot 3: Metrics Comparison Bar Chart
            metric_names = ["MAE (ug/m3)", "RMSE (ug/m3)"]
            base_vals = [base_persist_metrics["mae"], base_persist_metrics["rmse"]]
            model_vals = [ml_metrics["mae"], ml_metrics["rmse"]]
            x = np.arange(len(metric_names))
            width = 0.35
            axes[1, 0].bar(x - width/2, base_vals, width, label="24h Persistence Baseline", color="#aec7e8")
            axes[1, 0].bar(x + width/2, model_vals, width, label=f"Trained ML ({model_type.upper()})", color="#1f77b4")
            axes[1, 0].set_title("Test Error Comparison: Baseline vs ML Model")
            axes[1, 0].set_xticks(x)
            axes[1, 0].set_xticklabels(metric_names)
            axes[1, 0].set_ylabel("Error (ug/m3, lower is better)")
            axes[1, 0].legend()
            axes[1, 0].grid(True, alpha=0.3, axis='y')

            # Subplot 4: Top 10 Feature Importances
            if top_features:
                f_names = [item["feature"] for item in top_features[:10]][::-1]
                f_imps = [item["importance"] for item in top_features[:10]][::-1]
                axes[1, 1].barh(f_names, f_imps, color="#8c564b")
                axes[1, 1].set_title("Top 10 Predictive Features (Empirical Tree Split)")
                axes[1, 1].set_xlabel("Relative Importance")
                axes[1, 1].grid(True, alpha=0.3, axis='x')

            plt.tight_layout()
            plt.savefig(plot_save_path, dpi=150)
            plt.close()
            print(f"  -> Performance plot: {plot_save_path}")
        except Exception as e:
            print(f"  [Notice] Could not generate plot: {e}")

    print("\nTraining and evaluation pipeline completed successfully!")
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train 24-hour ahead PM2.5 prediction model for Hyderabad.")
    parser.add_argument("--data-path", type=str, default=None, help="Path to citywide hourly CSV.")
    parser.add_argument("--save-dir", type=str, default=None, help="Directory to save model & metadata.")
    parser.add_argument("--model-type", type=str, default="rf", choices=["rf", "hist_gb", "xgboost"],
                        help="Model algorithm to train (default: rf).")
    parser.add_argument("--test-size", type=float, default=0.20, help="Test set fraction (chronological split).")
    parser.add_argument("--no-plot", action="store_true", help="Disable plotting.")

    args = parser.parse_args()
    train_and_evaluate(
        data_path=args.data_path,
        save_dir=args.save_dir,
        model_type=args.model_type,
        test_size=args.test_size,
        generate_plot=not args.no_plot
    )
