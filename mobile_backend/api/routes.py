"""
AirGuard AI Mobile API Routes.
Exposes clean REST endpoints connecting to shared data service, ML models, and diagnostic engines.
"""

import sys
from pathlib import Path
from datetime import datetime, date, time
from typing import Dict, List, Optional, Any
import numpy as np
import pandas as pd
from pydantic import BaseModel, Field
from fastapi import APIRouter, HTTPException, Query

# Add qubit_air project root to path
backend_dir = Path(__file__).resolve().parent.parent
project_dir = backend_dir.parent
sys.path.insert(0, str(project_dir))

from src.stations import STATIONS_CATALOG, POPULAR_LOCALITIES, find_nearest_stations, get_stations_dataframe
from src.data_service import AirQualityDataService
from src.forecasting import generate_24h_forecast
from src.source_analysis import diagnose_probable_sources
from src.mitigation import generate_mitigation_actions
from src.simulator import simulate_mitigation_scenario
from src.spike_detection import scan_citywide_spikes, detect_station_spikes

router = APIRouter(prefix="/api")

# Initialize shared data service
data_service = AirQualityDataService()
min_dt, max_dt = data_service.get_date_bounds()


def parse_datetime(date_str: str, hour: int) -> datetime:
    """Parses date string and hour into valid dataset timestamp."""
    try:
        d = datetime.strptime(date_str, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid date format: '{date_str}'. Expected YYYY-MM-DD.")

    if hour < 0 or hour > 23:
        raise HTTPException(status_code=400, detail=f"Hour must be between 0 and 23. Got {hour}.")

    dt = datetime.combine(d, time(hour, 0))
    if dt < min_dt or dt > max_dt:
        raise HTTPException(
            status_code=400,
            detail=f"Selected timestamp {dt} is outside dataset coverage ({min_dt.strftime('%Y-%m-%d')} to {max_dt.strftime('%Y-%m-%d')})."
        )
    return dt


def resolve_location(loc_input: Optional[str]) -> Dict[str, Any]:
    """
    Resolves input string into station name, locality context, and proximity info.
    """
    if not loc_input or loc_input == "All Hyderabad (Citywide Average)":
        return {
            "is_citywide": True,
            "station_name": "All Hyderabad (Citywide Average)",
            "locality_name": None,
            "distance_km": None,
            "nearest_note": "Citywide composite average combining all 14 monitoring stations."
        }

    # Check if exact station name
    if loc_input in data_service.station_names:
        return {
            "is_citywide": False,
            "station_name": loc_input,
            "locality_name": None,
            "distance_km": 0.0,
            "nearest_note": f"Station {loc_input} monitored site."
        }

    # Check if matches popular localities
    matched_loc = next((l for l in POPULAR_LOCALITIES if loc_input.lower() in l["name"].lower()), None)
    if matched_loc:
        nearest = find_nearest_stations(matched_loc["latitude"], matched_loc["longitude"], top_k=1)[0]
        return {
            "is_citywide": False,
            "station_name": nearest["station_name"],
            "locality_name": matched_loc["name"],
            "distance_km": nearest["distance_km"],
            "nearest_note": f"{matched_loc['name']} is nearest to {nearest['station_name']} ({nearest['distance_km']} km away)."
        }

    # Default fallback to citywide
    return {
        "is_citywide": True,
        "station_name": "All Hyderabad (Citywide Average)",
        "locality_name": None,
        "distance_km": None,
        "nearest_note": "Citywide composite average."
    }


# -------------------------------------------------------------
# 1. Health & Metadata
# -------------------------------------------------------------
@router.get("/health")
def get_health():
    """Returns system status, active stations, and dataset temporal boundaries."""
    return {
        "status": "healthy",
        "system": "AirGuard AI Mobile API",
        "stations_count": len(data_service.station_names),
        "data_coverage": {
            "start": min_dt.strftime("%Y-%m-%d %H:%M:%S"),
            "end": max_dt.strftime("%Y-%m-%d %H:%M:%S"),
            "total_hours": len(data_service.df_city_aligned)
        },
        "archive_label": f"Historical Archive ({min_dt.strftime('%d %b %Y')} to {max_dt.strftime('%d %b %Y')})"
    }


# -------------------------------------------------------------
# 2. Locations & Stations
# -------------------------------------------------------------
@router.get("/locations")
def get_locations():
    """Returns pre-configured popular localities and stations for search dropdowns."""
    localities = []
    for loc in POPULAR_LOCALITIES:
        nearest = find_nearest_stations(loc["latitude"], loc["longitude"], top_k=1)[0]
        localities.append({
            "name": loc["name"],
            "latitude": loc["latitude"],
            "longitude": loc["longitude"],
            "nearest_station": nearest["station_name"],
            "distance_km": nearest["distance_km"]
        })

    stations = []
    for s_id, s_meta in STATIONS_CATALOG.items():
        stations.append({
            "name": s_id,
            "display_name": s_meta["display_name"],
            "latitude": s_meta["latitude"],
            "longitude": s_meta["longitude"],
            "zone": s_meta["zone"],
            "area_type": s_meta["area_type"]
        })

    return {
        "citywide_option": "All Hyderabad (Citywide Average)",
        "localities": localities,
        "stations": stations
    }


@router.get("/stations")
def get_stations():
    """Returns detailed station catalog with coordinates, environmental zones, and operating agencies."""
    records = []
    for s_name, meta in STATIONS_CATALOG.items():
        records.append({
            "id": s_name,
            "name": s_name,
            "display_name": meta["display_name"],
            "latitude": meta["latitude"],
            "longitude": meta["longitude"],
            "zone": meta["zone"],
            "area_type": meta["area_type"],
            "operating_agency": meta["operating_agency"],
            "environment_context": meta.get("environment_context", ""),
            "key_concerns": meta.get("key_concerns", [])
        })
    return {"stations": records}


# -------------------------------------------------------------
# 3. Air Quality Snapshot
# -------------------------------------------------------------
@router.get("/air-quality")
def get_air_quality(
    date: str = Query("2026-01-31", description="Date in YYYY-MM-DD"),
    hour: int = Query(8, description="Hour of the day (0-23)"),
    location: Optional[str] = Query("Kukatpally", description="Locality or Station name")
):
    """
    Retrieves instantaneous and rolling 24h/8h averaged pollutants and CPCB AQI.
    """
    selected_dt = parse_datetime(date, hour)
    loc_meta = resolve_location(location)
    station_name = loc_meta["station_name"]

    snapshot = data_service.get_snapshot(selected_dt, station_name)
    aqi_res = snapshot["aqi_result"]
    cat_info = aqi_res["category_info"]

    # Generate citizen-friendly plain-language statement
    cat_name = aqi_res["category"]
    prom_p = aqi_res["prominent_pollutant"] or "Particulates"
    if cat_name in ["Good", "Satisfactory"]:
        summary_tone = "Clean air conditions today! The ambient air in this area is generally safe for all normal daily activities."
    elif cat_name == "Moderate":
        summary_tone = f"Air quality is Moderate in this area. {prom_p} levels are slightly elevated. Sensitive individuals should pace outdoor exertion."
    elif cat_name == "Poor":
        summary_tone = f"Air quality is Poor. Elevated {prom_p} can cause breathing discomfort on prolonged exposure. Consider wearing a mask outdoors."
    else:
        summary_tone = f"Air quality is {cat_name}! Significant pollution levels detected. Vulnerable individuals should avoid outdoor exertion."

    return {
        "timestamp": selected_dt.strftime("%Y-%m-%d %H:%M:%S"),
        "timestamp_display": selected_dt.strftime("%A, %d %B %Y at %I:%M %p"),
        "requested_location": location,
        "resolved_station": station_name,
        "is_citywide": loc_meta["is_citywide"],
        "locality_context": {
            "locality_name": loc_meta["locality_name"],
            "distance_km": loc_meta["distance_km"],
            "note": loc_meta["nearest_note"]
        },
        "station_info": snapshot["station_info"],
        "aqi": {
            "score": aqi_res["aqi"],
            "category": cat_name,
            "color": cat_info["color"],
            "bg_color": cat_info["bg_color"],
            "prominent_pollutant": prom_p,
            "status_display": aqi_res["status_display"],
            "is_official": aqi_res["is_official"],
            "health_statement": cat_info["health_statement"],
            "precaution": cat_info["precaution"],
            "plain_language_summary": summary_tone,
            "sub_indices": aqi_res["sub_indices"],
            "disclaimer": aqi_res["disclaimer"]
        },
        "pollutants": {
            "instantaneous": snapshot["instant_pollutants"],
            "rolling_averaged": snapshot["averaged_pollutants"]
        }
    }


# -------------------------------------------------------------
# 4. Citywide Hotspots
# -------------------------------------------------------------
@router.get("/hotspots")
def get_hotspots(
    date: str = Query("2026-01-31", description="Date in YYYY-MM-DD"),
    hour: int = Query(8, description="Hour of the day (0-23)")
):
    """
    Returns all 14 monitoring stations ranked from highest pollution to lowest with coordinates.
    """
    selected_dt = parse_datetime(date, hour)
    hotspots_df = data_service.get_hotspot_rankings(selected_dt)

    records = []
    for _, row in hotspots_df.iterrows():
        s_name = row["station_name"]
        meta = STATIONS_CATALOG.get(s_name, {})
        records.append({
            "rank": int(row["rank"]),
            "station_id": s_name,
            "station_name": s_name,
            "display_name": row["display_name"],
            "latitude": float(row["latitude"]),
            "longitude": float(row["longitude"]),
            "zone": row["zone"],
            "area_type": row["area_type"],
            "aqi": round(row["AQI"]) if pd.notna(row["AQI"]) else None,
            "category": row["category"],
            "category_color": row["category_color"],
            "pm25": float(row["PM2.5"]) if pd.notna(row["PM2.5"]) else None,
            "pm10": float(row["PM10"]) if pd.notna(row["PM10"]) else None,
            "no2": float(row["NO2"]) if pd.notna(row["NO2"]) else None,
            "so2": float(row["SO2"]) if pd.notna(row["SO2"]) else None,
            "co": float(row["CO"]) if pd.notna(row["CO"]) else None,
            "o3": float(row["O3"]) if pd.notna(row["O3"]) else None,
            "prominent_pollutant": row["prominent_pollutant"],
            "is_monitored": bool(row["is_monitored"])
        })

    return {
        "timestamp": selected_dt.strftime("%Y-%m-%d %H:%M:%S"),
        "hotspots_count": len(records),
        "rankings": records
    }


# -------------------------------------------------------------
# 5. 24-Hour Predictive Forecast
# -------------------------------------------------------------
@router.get("/forecast")
def get_forecast(
    date: str = Query("2026-01-31", description="Date in YYYY-MM-DD"),
    hour: int = Query(8, description="Hour of the day (0-23)"),
    location: Optional[str] = Query("Kukatpally", description="Locality or Station name")
):
    """
    Generates 24-hour ahead hourly PM2.5 forecast from selected timestamp without future data leakage.
    """
    selected_dt = parse_datetime(date, hour)
    loc_meta = resolve_location(location)
    station_name = loc_meta["station_name"]

    snapshot = data_service.get_snapshot(selected_dt, station_name)
    instant_pollutants = snapshot["instant_pollutants"]

    # Calibrate station offset
    citywide_snap = data_service.get_snapshot(selected_dt, "All Hyderabad (Citywide Average)")
    curr_city_pm25 = citywide_snap["instant_pollutants"].get("PM2.5") or 30.0
    curr_st_pm25 = instant_pollutants.get("PM2.5") or curr_city_pm25
    offset = curr_st_pm25 - curr_city_pm25 if not loc_meta["is_citywide"] else 0.0

    fc = generate_24h_forecast(
        selected_dt,
        data_service.df_city_aligned,
        station_offset=offset,
        station_name=station_name
    )
    fc_df = fc["forecast_df"]

    hourly_items = []
    for _, row in fc_df.iterrows():
        hourly_items.append({
            "horizon": row["horizon"],
            "hour_step": int(row["hour_step"]),
            "forecast_time": row["forecast_time"].strftime("%Y-%m-%d %H:%M:%S"),
            "forecast_time_display": row["forecast_time_str"],
            "predicted_pm25": float(row["predicted_pm25"]),
            "predicted_category": row["predicted_category"],
            "category_color": row["category_color"],
            "actual_pm25": float(row["actual_pm25"]) if row["has_actual"] else None,
            "has_actual": bool(row["has_actual"])
        })

    return {
        "timestamp": selected_dt.strftime("%Y-%m-%d %H:%M:%S"),
        "station_name": station_name,
        "current_pm25": fc["current_pm25"],
        "mean_24h_predicted": fc["mean_24h_predicted"],
        "max_24h_predicted": fc["max_24h_predicted"],
        "min_24h_predicted": fc["min_24h_predicted"],
        "trend": fc["trend"],
        "trend_desc": fc["trend_desc"],
        "evaluation": {
            "has_ground_truth": fc["mae_vs_actual"] is not None,
            "actuals_count": fc["actuals_count"],
            "mae_vs_actual": fc["mae_vs_actual"],
            "rmse_vs_actual": fc["rmse_vs_actual"]
        },
        "hourly_forecast": hourly_items
    }


# -------------------------------------------------------------
# 6. Probable Source Diagnostics
# -------------------------------------------------------------
@router.get("/source-analysis")
def get_source_analysis(
    date: str = Query("2026-01-31", description="Date in YYYY-MM-DD"),
    hour: int = Query(8, description="Hour of the day (0-23)"),
    location: Optional[str] = Query("Kukatpally", description="Locality or Station name")
):
    """
    Evaluates multi-pollutant stoichiometric ratios and station context to identify probable contributors.
    """
    selected_dt = parse_datetime(date, hour)
    loc_meta = resolve_location(location)
    station_name = loc_meta["station_name"]

    snapshot = data_service.get_snapshot(selected_dt, station_name)
    diag = diagnose_probable_sources(
        snapshot["instant_pollutants"],
        hour=selected_dt.hour,
        month=selected_dt.month,
        station_meta=snapshot["station_info"]
    )
    return {
        "timestamp": selected_dt.strftime("%Y-%m-%d %H:%M:%S"),
        "station_name": station_name,
        "coarse_fine_ratio": diag["coarse_fine_ratio"],
        "dominant_contributors": diag["dominant_contributors"],
        "disclaimer": diag["disclaimer"]
    }


# -------------------------------------------------------------
# 7. Actionable Recommendations & Guidance
# -------------------------------------------------------------
@router.get("/recommendations")
def get_recommendations(
    date: str = Query("2026-01-31", description="Date in YYYY-MM-DD"),
    hour: int = Query(8, description="Hour of the day (0-23)"),
    location: Optional[str] = Query("Kukatpally", description="Locality or Station name")
):
    """
    Returns both Citizen Health Advisories and Authority Mitigation Directives.
    """
    selected_dt = parse_datetime(date, hour)
    loc_meta = resolve_location(location)
    station_name = loc_meta["station_name"]

    snapshot = data_service.get_snapshot(selected_dt, station_name)
    aqi_res = snapshot["aqi_result"]
    cat_name = aqi_res["category"]

    diag = diagnose_probable_sources(
        snapshot["instant_pollutants"],
        hour=selected_dt.hour,
        month=selected_dt.month,
        station_meta=snapshot["station_info"]
    )

    actions = generate_mitigation_actions(
        aqi_category=cat_name,
        prominent_pollutant=aqi_res["prominent_pollutant"],
        pollutants=snapshot["instant_pollutants"],
        probable_sources=diag["dominant_contributors"],
        forecast_trend="Stable",
        station_meta=snapshot["station_info"]
    )

    # Citizen Health Guidance Cards
    if cat_name in ["Good", "Satisfactory"]:
        citizen_guidance = [
            {"activity": "Walking & Jogging", "status": "Safe for Outdoor Walks", "color": "#10B981", "desc": "Clean ambient air. Ideal conditions for morning walks."},
            {"activity": "Children & Playgrounds", "status": "Outdoor Play Permitted", "color": "#10B981", "desc": "Children can freely play outdoors in parks."},
            {"activity": "Home Ventilation", "status": "Open Windows Freely", "color": "#10B981", "desc": "Good natural ventilation during daytime hours."},
            {"activity": "Face Masks", "status": "Not Required", "color": "#10B981", "desc": "Clean air within national standard limits."}
        ]
    elif cat_name == "Moderate":
        citizen_guidance = [
            {"activity": "Walking & Jogging", "status": "Caution for Seniors", "color": "#F59E0B", "desc": "Walks are fine, but pace exertion and avoid heavy traffic junctions."},
            {"activity": "Children & Playgrounds", "status": "Normal Outdoor Play", "color": "#F59E0B", "desc": "Safe for children, but avoid continuous sprints near roads."},
            {"activity": "Home Ventilation", "status": "Ventilate After 10 AM", "color": "#F59E0B", "desc": "Keep windows closed in early morning; open during midday."},
            {"activity": "Face Masks", "status": "Optional for Sensitive Groups", "color": "#F59E0B", "desc": "Asthma and allergy patients should carry inhalers."}
        ]
    elif cat_name == "Poor":
        citizen_guidance = [
            {"activity": "Walking & Jogging", "status": "Limit Prolonged Walks", "color": "#F97316", "desc": "Limit outdoor exertion to under 30 minutes; avoid busy corridors."},
            {"activity": "Children & Playgrounds", "status": "Shift Sports Indoors", "color": "#F97316", "desc": "Children should avoid strenuous playground running."},
            {"activity": "Home Ventilation", "status": "Keep Windows Closed", "color": "#F97316", "desc": "Seal windows during rush-hour traffic and inversion hours."},
            {"activity": "Face Masks", "status": "Wear N95 Mask", "color": "#F97316", "desc": "Particulate respirator recommended near traffic corridors."}
        ]
    else:
        citizen_guidance = [
            {"activity": "Walking & Jogging", "status": "Avoid Outdoor Exercise", "color": "#EF4444", "desc": "High pollution detected. Avoid outdoor physical activity."},
            {"activity": "Children & Playgrounds", "status": "Keep Children Indoors", "color": "#EF4444", "desc": "Children should remain indoors to protect developing lungs."},
            {"activity": "Home Ventilation", "status": "Seal Windows & Purify", "color": "#EF4444", "desc": "Keep doors and windows shut; use HEPA air purification."},
            {"activity": "Face Masks", "status": "N95 Mask Mandatory", "color": "#EF4444", "desc": "Wear certified particulate filter respirator if stepping out."}
        ]

    return {
        "timestamp": selected_dt.strftime("%Y-%m-%d %H:%M:%S"),
        "station_name": station_name,
        "aqi_category": cat_name,
        "citizen_health_guidance": citizen_guidance,
        "authority_mitigation_actions": actions
    }


# -------------------------------------------------------------
# 8. Episodic Spike Detection
# -------------------------------------------------------------
@router.get("/spikes")
def get_spikes(
    date: str = Query("2026-01-31", description="Date in YYYY-MM-DD"),
    hour: int = Query(8, description="Hour of the day (0-23)")
):
    """
    Scans all 14 stations to detect acute localized episodic surges.
    """
    selected_dt = parse_datetime(date, hour)
    spikes = scan_citywide_spikes(data_service, selected_dt)
    return {
        "timestamp": selected_dt.strftime("%Y-%m-%d %H:%M:%S"),
        "spikes_count": len(spikes),
        "spikes": spikes
    }


# -------------------------------------------------------------
# 9. Mitigation What-If Policy Simulation
# -------------------------------------------------------------
class SimulationRequest(BaseModel):
    date: str = Field("2026-01-31", description="YYYY-MM-DD")
    hour: int = Field(8, ge=0, le=23)
    location: Optional[str] = "Kukatpally"
    traffic_reduction_pct: float = Field(20.0, ge=0.0, le=50.0)
    dust_suppression_pct: float = Field(30.0, ge=0.0, le=60.0)
    industrial_abatement_pct: float = Field(15.0, ge=0.0, le=50.0)


@router.post("/mitigation-simulation")
def post_mitigation_simulation(req: SimulationRequest):
    """
    Exploratory what-if policy scenario simulator.
    """
    selected_dt = parse_datetime(req.date, req.hour)
    loc_meta = resolve_location(req.location)
    station_name = loc_meta["station_name"]

    snapshot = data_service.get_snapshot(selected_dt, station_name)
    instant_pollutants = snapshot["instant_pollutants"]

    sim_result = simulate_mitigation_scenario(
        instant_pollutants,
        traffic_reduction_pct=req.traffic_reduction_pct,
        dust_suppression_pct=req.dust_suppression_pct,
        industrial_abatement_pct=req.industrial_abatement_pct
    )
    sim_result["location"] = station_name
    sim_result["timestamp"] = selected_dt.strftime("%Y-%m-%d %H:%M:%S")

    return sim_result
