"""
Mitigation What-If Scenario Simulator for Hyderabad Air Pollution.

Provides environmental policymakers and municipal authorities with exploratory
sensitivity projections to simulate potential air quality impacts of localized
policy interventions (traffic restrictions, construction dust suppression, industrial abatement).

Scientific Notice: Outputs represent exploratory hypothetical scenarios based on
stoichiometric elasticity indicators. They are NOT validated causal chemical transport
or CFD micro-dispersion models.
"""

from typing import Dict, Any
import numpy as np

from src.aqi import compute_official_cpcb_aqi, get_aqi_category_info


def simulate_mitigation_scenario(
    baseline_pollutants: Dict[str, float],
    traffic_reduction_pct: float = 0.0,
    dust_suppression_pct: float = 0.0,
    industrial_abatement_pct: float = 0.0
) -> Dict[str, Any]:
    """
    Simulates indicative changes in pollutant concentrations and AQI resulting from
    specified percentage interventions.

    Parameters:
    -----------
    baseline_pollutants : Dict[str, float]
        Dictionary of current pollutant levels ('PM2.5', 'PM10', 'NO2', 'SO2', 'CO', 'O3')
    traffic_reduction_pct : float
        Simulated percentage reduction in vehicular traffic volume & fleet emissions (0 - 50%)
    dust_suppression_pct : float
        Simulated percentage enforcement in construction and road dust controls (0 - 60%)
    industrial_abatement_pct : float
        Simulated percentage industrial stack scrubbing & clean fuel switching (0 - 50%)
    """
    pm25_base = baseline_pollutants.get("PM2.5") or 0.0
    pm10_base = baseline_pollutants.get("PM10") or 0.0
    no2_base = baseline_pollutants.get("NO2") or 0.0
    so2_base = baseline_pollutants.get("SO2") or 0.0
    co_base = baseline_pollutants.get("CO") or 0.0
    o3_base = baseline_pollutants.get("O3") or 0.0

    # Coarse crustal dust fraction (PM10 - PM2.5) and fine combustion soot fraction
    coarse_dust = max(0.0, pm10_base - pm25_base)
    fine_pm = pm25_base

    # Fractional reductions based on intervention sensitivities
    # 1. Dust Suppression primarily suppresses coarse crustal PM (PM10 - PM2.5) with minor fine impact (~15%)
    dust_coarse_reduction = coarse_dust * (dust_suppression_pct / 100.0) * 0.70
    dust_fine_reduction = fine_pm * (dust_suppression_pct / 100.0) * 0.15

    # 2. Traffic Interventions reduce tailpipe soot (fine PM2.5), NO2, and CO
    traffic_fine_reduction = fine_pm * (traffic_reduction_pct / 100.0) * 0.40
    traffic_coarse_reduction = coarse_dust * (traffic_reduction_pct / 100.0) * 0.20  # reduced road turbulence
    traffic_no2_reduction = no2_base * (traffic_reduction_pct / 100.0) * 0.65
    traffic_co_reduction = co_base * (traffic_reduction_pct / 100.0) * 0.55

    # 3. Industrial Interventions reduce SO2, industrial PM2.5, and NO2
    ind_so2_reduction = so2_base * (industrial_abatement_pct / 100.0) * 0.80
    ind_fine_reduction = fine_pm * (industrial_abatement_pct / 100.0) * 0.25
    ind_no2_reduction = no2_base * (industrial_abatement_pct / 100.0) * 0.25

    # Net simulated concentrations
    total_pm25_reduction = dust_fine_reduction + traffic_fine_reduction + ind_fine_reduction
    total_pm10_reduction = (dust_coarse_reduction + traffic_coarse_reduction) + total_pm25_reduction

    pm25_sim = max(5.0, round(pm25_base - total_pm25_reduction, 1))
    pm10_sim = max(10.0, round(pm10_base - total_pm10_reduction, 1))
    no2_sim = max(5.0, round(no2_base - (traffic_no2_reduction + ind_no2_reduction), 1))
    so2_sim = max(2.0, round(so2_base - ind_so2_reduction, 1))
    co_sim = max(0.1, round(co_base - traffic_co_reduction, 2))
    o3_sim = round(o3_base, 1)  # Ozone is secondary and non-linear, left invariant

    sim_pollutants = {
        "PM2.5": pm25_sim,
        "PM10": pm10_sim,
        "NO2": no2_sim,
        "SO2": so2_sim,
        "CO": co_sim,
        "O3": o3_sim
    }

    # Re-evaluate AQI under baseline vs simulated scenario
    baseline_aqi = compute_official_cpcb_aqi(baseline_pollutants, is_standard_averaged=False)
    simulated_aqi = compute_official_cpcb_aqi(sim_pollutants, is_standard_averaged=False)

    base_score = baseline_aqi["aqi"] or 0
    sim_score = simulated_aqi["aqi"] or 0
    aqi_reduction = base_score - sim_score

    return {
        "interventions": {
            "traffic_reduction_pct": traffic_reduction_pct,
            "dust_suppression_pct": dust_suppression_pct,
            "industrial_abatement_pct": industrial_abatement_pct
        },
        "baseline": {
            "pollutants": baseline_pollutants,
            "aqi": base_score,
            "category": baseline_aqi["category"],
            "category_color": baseline_aqi["category_info"]["color"],
            "prominent_pollutant": baseline_aqi["prominent_pollutant"]
        },
        "simulated": {
            "pollutants": sim_pollutants,
            "aqi": sim_score,
            "category": simulated_aqi["category"],
            "category_color": simulated_aqi["category_info"]["color"],
            "prominent_pollutant": simulated_aqi["prominent_pollutant"]
        },
        "impact": {
            "aqi_reduction": aqi_reduction,
            "aqi_reduction_pct": round((aqi_reduction / max(1, base_score)) * 100, 1),
            "pm25_reduction": round(pm25_base - pm25_sim, 1),
            "pm10_reduction": round(pm10_base - pm10_sim, 1),
            "category_improved": base_score > sim_score and (baseline_aqi["category"] != simulated_aqi["category"])
        },
        "disclaimer": (
            "SCENARIO DISCLAIMER: This what-if model provides indicative sensitivity estimates based on "
            "empirical stoichiometric elasticity ratios. It is intended for exploratory policy prioritization "
            "and does NOT represent a validated causal photochemical dispersion simulation."
        )
    }
