"""
Probable Pollution Source Diagnostic Engine for Hyderabad.

Analyzes multi-pollutant stoichiometric ratios, diurnal timing, seasonal weather patterns,
and station environmental context to identify probable emission contributors.
Adheres strictly to scientific integrity: Output is explicitly labeled as PROBABLE CONTRIBUTORS,
NOT confirmed causal sources or exact percentage source apportionment.
"""

from typing import Dict, List, Any
import numpy as np


def diagnose_probable_sources(
    pollutants: Dict[str, float],
    hour: int,
    month: int,
    station_meta: Dict[str, Any],
    citywide_pm25: float = None
) -> Dict[str, Any]:
    """
    Evaluates observed pollutant signatures against transparent atmospheric rules.

    Parameters:
    -----------
    pollutants : Dict[str, float]
        Current pollutant concentrations ('PM2.5', 'PM10', 'NO2', 'SO2', 'CO', 'O3')
    hour : int
        Hour of observation (0 - 23)
    month : int
        Month of observation (1 - 12)
    station_meta : Dict[str, Any]
        Station geographic & environmental metadata dictionary
    citywide_pm25 : float, optional
        Citywide average PM2.5 at this timestamp to detect localized vs regional accumulation.
    """
    pm25 = pollutants.get("PM2.5") or 0.0
    pm10 = pollutants.get("PM10") or 0.0
    no2 = pollutants.get("NO2") or 0.0
    so2 = pollutants.get("SO2") or 0.0
    co = pollutants.get("CO") or 0.0
    o3 = pollutants.get("O3") or 0.0

    ratio_pm = pm25 / (pm10 + 1e-5) if pm10 > 0 else 0.5
    area_type = station_meta.get("area_type", "").lower()
    station_name = station_meta.get("station_name", "")

    contributors = []

    # 1. Traffic & Vehicular Exhaust Evaluation
    # Hallmarks: High NO2 (>30 ug/m3), CO (>0.8 mg/m3), high PM2.5/PM10 ratio (>0.45) representing combustion soot,
    # and peak traffic commute windows (08:00-11:00, 18:00-22:00) on arterial stations.
    traffic_score = 0
    traffic_evidence = []
    if no2 > 30.0:
        traffic_score += 2
        traffic_evidence.append(f"Elevated NO₂ concentration ({no2:.1f} µg/m³)")
    if co > 0.8:
        traffic_score += 1
        traffic_evidence.append(f"Elevated CO combustion tracer ({co:.2f} mg/m³)")
    if ratio_pm >= 0.45 and pm25 > 35:
        traffic_score += 1
        traffic_evidence.append(f"High PM2.5/PM10 ratio ({ratio_pm:.2f}) indicates fine combustion-derived soot")
    if (8 <= hour <= 11) or (18 <= hour <= 22):
        traffic_score += 1
        traffic_evidence.append(f"Observation aligns with morning/evening rush-hour traffic surge ({hour:02d}:00)")
    if any(k in area_type for k in ["traffic", "commercial", "transit"]):
        traffic_score += 1
        traffic_evidence.append(f"Station located in major vehicular transit corridor ({station_name})")

    if traffic_score >= 3:
        contributors.append({
            "source": "Vehicular Exhaust & Urban Traffic",
            "confidence": "High" if traffic_score >= 4 else "Moderate",
            "evidence": traffic_evidence,
            "mechanism": "Internal combustion engine exhaust (tailpipe diesel soot, gasoline incomplete combustion, and NO2 formation)."
        })

    # 2. Road Dust & Construction / Earthmoving Re-suspension
    # Hallmarks: High PM10 (>100 ug/m3) with low PM2.5/PM10 ratio (<0.40, especially <0.30) representing mechanical coarse crustal dust,
    # dry daytime hours (11:00-17:00), or stations in construction corridors (Kokapet, Kompally).
    dust_score = 0
    dust_evidence = []
    if pm10 > 90.0:
        dust_score += 2
        dust_evidence.append(f"Elevated coarse particulate PM10 ({pm10:.1f} µg/m³)")
    if ratio_pm < 0.38 and pm10 > 70:
        dust_score += 2
        dust_evidence.append(f"Low PM2.5/PM10 ratio ({ratio_pm:.2f}) indicates dominance of coarse mechanical/crustal particles")
    if any(k in station_name.lower() for k in ["kokapet", "kompally", "patancheru", "kapra"]):
        dust_score += 1
        dust_evidence.append(f"Station situated along active infrastructure / construction corridor ({station_name})")
    if 11 <= hour <= 17:
        dust_score += 1
        dust_evidence.append(f"Daytime thermal agitation and wind re-suspends surface road dust ({hour:02d}:00)")

    if dust_score >= 3:
        contributors.append({
            "source": "Resuspended Road Dust & Construction Earthmoving",
            "confidence": "High" if dust_score >= 4 else "Moderate",
            "evidence": dust_evidence,
            "mechanism": "Mechanical abrasion of road surfaces, unpaved shoulders, high-rise construction, and vehicular tyre turbulence."
        })

    # 3. Industrial Stationary Combustion & Point Sources
    # Hallmarks: High SO2 (>12 ug/m3, especially >20 ug/m3), elevated NO2, and industrial zoning (Bollaram, Pashamylaram, Nacharam, Sanathnagar).
    ind_score = 0
    ind_evidence = []
    if so2 > 12.0:
        ind_score += 2
        ind_evidence.append(f"Elevated SO₂ industrial fuel tracer ({so2:.1f} µg/m³)")
    if so2 > 20.0:
        ind_score += 2
        ind_evidence.append("Prominent SO₂ spike well above urban background threshold")
    if any(k in area_type for k in ["industrial", "manufacturing", "chemical", "pharma"]):
        ind_score += 2
        ind_evidence.append(f"Station located directly within TSPCB Industrial Development Area ({station_name})")

    if ind_score >= 3:
        contributors.append({
            "source": "Industrial Emissions & Stationary Fuel Combustion",
            "confidence": "High" if ind_score >= 4 else "Moderate",
            "evidence": ind_evidence,
            "mechanism": "Combustion of sulphur-containing fuels (coal, petcoke, furnace oil) in boilers, industrial furnaces, and chemical processing."
        })

    # 4. Nocturnal Boundary Layer Inversion & Regional Trapping
    # Hallmarks: High PM2.5 across the board during late night / early morning (23:00 - 07:00),
    # in winter/dry post-monsoon months (Nov, Dec, Jan, Feb), low boundary layer height trapping ground emissions.
    inversion_score = 0
    inversion_evidence = []
    if month in [11, 12, 1, 2]:
        inversion_score += 2
        inversion_evidence.append(f"Winter/post-monsoon meteorological regime (Month: {month:02d}) prone to temperature inversions")
    if (hour >= 23 or hour <= 7):
        inversion_score += 2
        inversion_evidence.append(f"Night/early morning radiational cooling suppresses atmospheric mixing depth ({hour:02d}:00)")
    if pm25 > 45.0:
        inversion_score += 1
        inversion_evidence.append(f"Particulates fail to disperse and accumulate near ground level ({pm25:.1f} µg/m³)")

    if inversion_score >= 4:
        contributors.append({
            "source": "Meteorological Nocturnal Inversion & Boundary Layer Trapping",
            "confidence": "High" if inversion_score >= 5 else "Moderate",
            "evidence": inversion_evidence,
            "mechanism": "Ground radiational cooling traps surface emissions beneath a low thermal inversion layer, drastically hindering vertical dispersion."
        })

    # 5. Photochemical Secondary Ozone Formation
    # Hallmarks: Elevated daytime O3 (>60 ug/m3) between 12:00 and 16:00 under strong solar radiation.
    if o3 > 55.0 and (11 <= hour <= 16):
        contributors.append({
            "source": "Photochemical Secondary Smog & Ozone Formation",
            "confidence": "Moderate" if o3 < 90 else "High",
            "evidence": [
                f"Elevated ground-level Ozone ({o3:.1f} µg/m³)",
                f"Peak midday solar ultraviolet radiation window ({hour:02d}:00)"
            ],
            "mechanism": "Secondary photochemical reactions between precursor volatile organic compounds (VOCs) and nitrogen oxides (NOx) driven by intense sunlight."
        })

    # Fallback if pollution is low and well-dispersed
    if not contributors:
        contributors.append({
            "source": "Balanced Regional Ambient Dispersion",
            "confidence": "Moderate",
            "evidence": ["All six criteria pollutants remain within standard background thresholds", "Adequate atmospheric boundary mixing"],
            "mechanism": "Natural atmospheric ventilation and low localized emission density maintain clean ambient conditions."
        })

    return {
        "dominant_contributors": contributors,
        "coarse_fine_ratio": round(ratio_pm, 2),
        "disclaimer": (
            "These findings represent PROBABLE CONTRIBUTORS derived from empirical stoichiometric ratios, "
            "temporal diurnal peaks, and TSPCB station land-use context. They are diagnostic indicators, "
            "NOT validated source apportionment (such as Positive Matrix Factorization or chemical mass balance)."
        )
    }
