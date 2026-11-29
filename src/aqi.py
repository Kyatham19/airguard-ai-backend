"""
Official Central Pollution Control Board (CPCB) National Air Quality Index (NAQI) Module.
Implements the exact Indian CPCB breakpoint tables, linear sub-index interpolation,
data sufficiency rules, and health impact categories.
"""

from typing import Dict, List, Optional, Tuple, Any
import numpy as np
import pandas as pd


# Official CPCB NAQI Breakpoint Table
# Format: List of tuples (B_low, B_high, I_low, I_high)
CPCB_BREAKPOINTS = {
    # PM2.5 in ug/m3 (24-hour average)
    "PM2.5": [
        (0.0, 30.0, 0, 50),
        (30.1, 60.0, 51, 100),
        (60.1, 90.0, 101, 200),
        (90.1, 120.0, 201, 300),
        (120.1, 250.0, 301, 400),
        (250.1, 500.0, 401, 500),
    ],
    # PM10 in ug/m3 (24-hour average)
    "PM10": [
        (0.0, 50.0, 0, 50),
        (50.1, 100.0, 51, 100),
        (100.1, 250.0, 101, 200),
        (250.1, 350.0, 201, 300),
        (350.1, 430.0, 301, 400),
        (430.1, 600.0, 401, 500),
    ],
    # NO2 in ug/m3 (24-hour average)
    "NO2": [
        (0.0, 40.0, 0, 50),
        (40.1, 80.0, 51, 100),
        (80.1, 180.0, 101, 200),
        (180.1, 280.0, 201, 300),
        (280.1, 400.0, 301, 400),
        (400.1, 500.0, 401, 500),
    ],
    # SO2 in ug/m3 (24-hour average)
    "SO2": [
        (0.0, 40.0, 0, 50),
        (40.1, 80.0, 51, 100),
        (80.1, 380.0, 101, 200),
        (380.1, 800.0, 201, 300),
        (800.1, 1600.0, 301, 400),
        (1600.1, 2000.0, 401, 500),
    ],
    # CO in mg/m3 (8-hour average)
    "CO": [
        (0.0, 1.0, 0, 50),
        (1.01, 2.0, 51, 100),
        (2.01, 10.0, 101, 200),
        (10.01, 17.0, 201, 300),
        (17.01, 34.0, 301, 400),
        (34.01, 50.0, 401, 500),
    ],
    # O3 in ug/m3 (8-hour average)
    "O3": [
        (0.0, 50.0, 0, 50),
        (50.1, 100.0, 51, 100),
        (100.1, 168.0, 101, 200),
        (168.1, 208.0, 201, 300),
        (208.1, 748.0, 301, 400),
        (748.1, 1000.0, 401, 500),
    ]
}


AQI_CATEGORIES = [
    {
        "name": "Good",
        "range": (0, 50),
        "color": "#10B981",  # Emerald Green
        "bg_color": "#ECFDF5",
        "health_statement": "Minimal impact. Air quality is considered satisfactory, and air pollution poses little or no risk.",
        "precaution": "Ideal conditions for outdoor physical activities for everyone."
    },
    {
        "name": "Satisfactory",
        "range": (51, 100),
        "color": "#84CC16",  # Lime Green
        "bg_color": "#F7FEE7",
        "health_statement": "Minor breathing discomfort to sensitive people (e.g. elderly, children, asthma patients).",
        "precaution": "Sensitive individuals should consider reducing prolonged heavy outdoor exertion."
    },
    {
        "name": "Moderate",
        "range": (101, 200),
        "color": "#EAB308",  # Amber/Yellow
        "bg_color": "#FEFCE8",
        "health_statement": "Breathing discomfort to people with lung disease, asthma, and heart conditions.",
        "precaution": "People with respiratory or cardiac ailments should limit outdoor exertion; avoid burning refuse."
    },
    {
        "name": "Poor",
        "range": (201, 300),
        "color": "#F97316",  # Orange
        "bg_color": "#FFF7ED",
        "health_statement": "Breathing discomfort to most people on prolonged exposure; significant symptoms in sensitive groups.",
        "precaution": "Vulnerable groups should avoid outdoor exertion. Wear particulate filter masks near major transit routes."
    },
    {
        "name": "Very Poor",
        "range": (301, 400),
        "color": "#EF4444",  # Red
        "bg_color": "#FEF2F2",
        "health_statement": "Respiratory illness on prolonged exposure; pronounced adverse effects in people with lung/heart diseases.",
        "precaution": "Everyone should avoid outdoor physical exertion. Keep windows closed during early morning inversion hours."
    },
    {
        "name": "Severe",
        "range": (401, 500),
        "color": "#991B1B",  # Deep Maroon
        "bg_color": "#450A0A",
        "health_statement": "Affects healthy individuals and seriously impacts those with existing medical conditions.",
        "precaution": "Emergency health advisory. Remain indoors, use air purifiers, and halt dust-generating construction activities."
    }
]


def calculate_sub_index(pollutant: str, concentration: float) -> Optional[float]:
    """
    Computes CPCB linear sub-index for a given pollutant and concentration.
    Formula: Ip = I_low + [(I_high - I_low) / (B_high - B_low)] * (Cp - B_low)
    """
    if concentration is None or np.isnan(concentration) or concentration < 0:
        return None

    norm_pollutant = pollutant.replace("_city_avg", "").upper()
    if norm_pollutant not in CPCB_BREAKPOINTS:
        return None

    breakpoints = CPCB_BREAKPOINTS[norm_pollutant]

    # Handle value exceeding highest breakpoint
    max_b_high, _, _, max_i_high = breakpoints[-1]
    if concentration > max_b_high:
        return float(max_i_high)

    for b_low, b_high, i_low, i_high in breakpoints:
        if b_low <= concentration <= b_high:
            sub_index = i_low + ((i_high - i_low) / (b_high - b_low)) * (concentration - b_low)
            return float(round(sub_index, 1))

    return None


def get_aqi_category_info(aqi_val: float) -> Dict[str, Any]:
    """Returns classification dictionary for a given numeric AQI score."""
    if aqi_val is None or np.isnan(aqi_val):
        return {
            "name": "Unavailable",
            "color": "#94A3B8",
            "bg_color": "#F1F5F9",
            "health_statement": "Insufficient monitoring data to determine AQI.",
            "precaution": "Check sensor uptime or select a timestamp with sufficient valid observations."
        }

    val = min(500.0, max(0.0, aqi_val))
    for cat in AQI_CATEGORIES:
        low, high = cat["range"]
        if low <= val <= high or (high == 500 and val >= 500):
            return cat

    return AQI_CATEGORIES[-1]


def compute_official_cpcb_aqi(
    pollutant_concentrations: Dict[str, float],
    is_standard_averaged: bool = False,
    averaging_notes: str = ""
) -> Dict[str, Any]:
    """
    Computes overall CPCB AQI, sub-indices, prominent pollutant, and data sufficiency check.

    Parameters:
    -----------
    pollutant_concentrations : Dict[str, float]
        Dictionary with keys in ['PM2.5', 'PM10', 'NO2', 'SO2', 'CO', 'O3']
    is_standard_averaged : bool
        True if inputs represent proper trailing 24h (PM2.5, PM10, NO2, SO2) and 8h (CO, O3) averages.
    averaging_notes : str
        Context note regarding time window.
    """
    sub_indices = {}
    valid_pollutants = 0
    has_pm = False

    for p in ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3"]:
        val = pollutant_concentrations.get(p)
        if val is not None and not np.isnan(val):
            si = calculate_sub_index(p, val)
            if si is not None:
                sub_indices[p] = si
                valid_pollutants += 1
                if p in ["PM2.5", "PM10"]:
                    has_pm = True

    # CPCB Minimum Data Sufficiency Check:
    # Requires at least 3 pollutants, at least one of which MUST be PM2.5 or PM10
    is_sufficient = (valid_pollutants >= 3) and has_pm

    if not is_sufficient:
        reason = []
        if valid_pollutants < 3:
            reason.append(f"Only {valid_pollutants} criteria pollutants monitored (minimum 3 required by CPCB).")
        if not has_pm:
            reason.append("Neither PM2.5 nor PM10 particulate measurement is available.")

        return {
            "aqi": None,
            "status": "UNAVAILABLE",
            "is_official": False,
            "is_sufficient": False,
            "category": "Unavailable",
            "category_info": get_aqi_category_info(None),
            "prominent_pollutant": None,
            "sub_indices": sub_indices,
            "reason_insufficient": " ".join(reason),
            "averaging_mode": "Insufficient",
            "disclaimer": "Official CPCB NAQI requires at least 3 criteria pollutants including at least one particulate matter (PM2.5 or PM10)."
        }

    # Overall AQI is the maximum of sub-indices
    prominent_pollutant = max(sub_indices, key=sub_indices.get)
    max_aqi = round(sub_indices[prominent_pollutant])
    cat_info = get_aqi_category_info(max_aqi)

    if is_standard_averaged:
        status_label = "OFFICIAL_CPCB_STANDARD"
        status_display = "Official CPCB 24h/8h Averaged AQI"
        disclaimer = "Calculated in accordance with CPCB NAQI guidelines using required 24-hour rolling averages (PM2.5, PM10, NO2, SO2) and 8-hour averages (CO, O3)."
    else:
        status_label = "ESTIMATED_HOURLY_APPROXIMATION"
        status_display = "Estimated Hourly Pseudo-AQI (Approximation)"
        disclaimer = "Derived from instantaneous 1-hour sensor concentrations. Official CPCB AQI strictly requires 24-hour averages for PM & NO2/SO2 and 8-hour averages for CO/O3."

    return {
        "aqi": max_aqi,
        "status": status_label,
        "status_display": status_display,
        "is_official": is_standard_averaged,
        "is_sufficient": True,
        "category": cat_info["name"],
        "category_info": cat_info,
        "prominent_pollutant": prominent_pollutant,
        "prominent_sub_index": sub_indices[prominent_pollutant],
        "sub_indices": sub_indices,
        "valid_pollutants_count": valid_pollutants,
        "averaging_mode": "Standard 24h/8h" if is_standard_averaged else "1-Hour Instantaneous",
        "averaging_notes": averaging_notes,
        "disclaimer": disclaimer
    }
