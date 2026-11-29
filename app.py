"""
AirGuard AI - Hyderabad Environmental & Predictive Intelligence Platform
Unified dual-portal Streamlit application:
  1. Citizen Portal - Understand your air quality & protect health
  2. Authority Portal - Manage pollution intelligence & policy interventions
"""

import os
import sys
from pathlib import Path
from datetime import datetime, date, time
import numpy as np
import pandas as pd
import streamlit as st

# Set LOKY core count for Windows stability
os.environ.setdefault("LOKY_MAX_CPU_COUNT", str(os.cpu_count() or 4))

project_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(project_dir))

from src.stations import STATIONS_CATALOG, POPULAR_LOCALITIES, find_nearest_stations
from src.data_service import AirQualityDataService
from src.ui_landing import render_landing_page
from src.ui_citizen import render_citizen_portal
from src.ui_authority import render_authority_portal

# Streamlit Configuration
st.set_page_config(
    page_title="AirGuard AI | Hyderabad Environmental Intelligence",
    page_icon="🌿",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Shared Custom Stylesheet
st.markdown("""
<style>
    html, body, [class*="css"] {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        color: #0F172A;
    }
    .main {
        background-color: #F8FAFC;
    }
    .top-nav {
        background: #0F172A;
        color: #FFFFFF;
        padding: 12px 20px;
        border-radius: 10px;
        margin-bottom: 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
    }
    .top-controls {
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 10px;
        padding: 14px 18px;
        margin-bottom: 20px;
        box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    }
</style>
""", unsafe_allow_html=True)


@st.cache_resource
def get_service():
    """Initializes and caches the shared data service."""
    return AirQualityDataService()


data_service = get_service()
min_dt, max_dt = data_service.get_date_bounds()

# Initialize Session State
if "active_portal" not in st.session_state:
    st.session_state["active_portal"] = "landing"

if "selected_date" not in st.session_state:
    st.session_state["selected_date"] = date(2026, 1, 31)

if "selected_hour" not in st.session_state:
    st.session_state["selected_hour"] = 8  # 8 AM default from user scenario

if "selected_location" not in st.session_state:
    st.session_state["selected_location"] = "Sanathnagar"

if "loc_mode" not in st.session_state:
    st.session_state["loc_mode"] = "Locality / Area"

# =========================================================
# ROUTING CONTROLLER
# =========================================================
if st.session_state["active_portal"] == "landing":
    render_landing_page(data_service)

else:
    active_portal = st.session_state["active_portal"]
    portal_title = "Citizen Portal" if active_portal == "citizen" else "Authority Portal"
    portal_tag = "Understand your air quality" if active_portal == "citizen" else "Pollution Intelligence Command Center"

    # Top Navigation Bar with Portal Switcher
    st.markdown(f"""
    <div class="top-nav">
        <div>
            <span style="font-size: 1.35rem; font-weight: 800; color: #38BDF8;">AirGuard AI</span>
            <span style="color: #64748B; margin: 0 8px;">|</span>
            <span style="font-size: 1.05rem; font-weight: 700; color: #FFFFFF;">{portal_title}</span>
            <span style="font-size: 0.8rem; color: #94A3B8; margin-left: 10px;">— {portal_tag}</span>
        </div>
        <div style="font-size: 0.8rem; color: #94A3B8;">
            📅 Historical Archive: Nov 2025 – Nov 2026
        </div>
    </div>
    """, unsafe_allow_html=True)

    # Switcher Buttons Row
    nav_col1, nav_col2, nav_col3 = st.columns([1.5, 1.5, 4.0])
    with nav_col1:
        if st.button("← Return to Landing Page", use_container_width=True):
            st.session_state["active_portal"] = "landing"
            st.rerun()

    with nav_col2:
        target_portal = "authority" if active_portal == "citizen" else "citizen"
        target_label = "Switch to Authority View ⚙️" if active_portal == "citizen" else "Switch to Citizen View 👤"
        if st.button(target_label, type="secondary", use_container_width=True):
            st.session_state["active_portal"] = target_portal
            st.rerun()

    # Shared Date, Time & Location Control Bar
    st.markdown("<div class='top-controls'>", unsafe_allow_html=True)
    c_loc_mode, c_loc_val, c_date, c_hour = st.columns([1.1, 1.8, 1.1, 0.9])

    with c_loc_mode:
        loc_mode = st.radio(
            "Location Filter",
            ["Locality / Area", "Monitoring Station"],
            horizontal=True,
            index=0 if st.session_state["loc_mode"] == "Locality / Area" else 1,
            key="radio_loc_mode"
        )
        st.session_state["loc_mode"] = loc_mode

    with c_loc_val:
        nearby_msg = None
        if loc_mode == "Locality / Area":
            locality_names = [loc["name"] for loc in POPULAR_LOCALITIES]
            default_loc_idx = 7  # Kukatpally default
            selected_locality = st.selectbox(
                "Select Hyderabad Area / Locality",
                options=locality_names,
                index=default_loc_idx,
                key="select_locality"
            )
            loc_data = next(l for l in POPULAR_LOCALITIES if l["name"] == selected_locality)
            matches = find_nearest_stations(loc_data["latitude"], loc_data["longitude"], top_k=1)
            primary_st = matches[0]
            current_location = primary_st["station_name"]
            st.session_state["selected_location"] = current_location
            nearby_msg = (
                f"📍 **{selected_locality}** is closest to **{primary_st['station_name']}** "
                f"({primary_st['distance_km']} km away). Station measurements represent monitored sites."
            )
        else:
            station_options = ["All Hyderabad (Citywide Average)"] + data_service.station_names
            st_idx = station_options.index(st.session_state["selected_location"]) if st.session_state["selected_location"] in station_options else 0
            current_location = st.selectbox(
                "Select Monitoring Station",
                options=station_options,
                index=st_idx,
                key="select_station"
            )
            st.session_state["selected_location"] = current_location

    with c_date:
        selected_date = st.date_input(
            "Historical Date",
            value=st.session_state["selected_date"],
            min_value=min_dt.date(),
            max_value=max_dt.date(),
            key="date_input"
        )
        st.session_state["selected_date"] = selected_date

    with c_hour:
        hour_labels = [f"{h:02d}:00" for h in range(24)]
        hour_idx = st.session_state["selected_hour"]
        selected_hour_str = st.selectbox(
            "Hour (24h)",
            options=hour_labels,
            index=hour_idx,
            key="hour_input"
        )
        selected_hour = int(selected_hour_str.split(":")[0])
        st.session_state["selected_hour"] = selected_hour

    st.markdown("</div>", unsafe_allow_html=True)

    if nearby_msg:
        st.info(nearby_msg)

    # Compute shared snapshot for the selected historical timestamp and location
    selected_timestamp = pd.Timestamp(datetime.combine(selected_date, time(selected_hour, 0)))
    snapshot = data_service.get_snapshot(selected_timestamp, current_location)

    shared_context = {
        "timestamp": selected_timestamp,
        "location": current_location,
        "snapshot": snapshot
    }

    # Render Active Portal View
    if active_portal == "citizen":
        render_citizen_portal(data_service, shared_context)
    else:
        render_authority_portal(data_service, shared_context)
