"""
Citizen Portal UI Module - AirGuard AI Hyderabad.
Simple, approachable, citizen-centric air pollution intelligence, health advisories,
and plain-language 24-hour predictive forecasts.
"""

import streamlit as st
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from src.stations import POPULAR_LOCALITIES, find_nearest_stations, STATIONS_CATALOG
from src.forecasting import generate_24h_forecast


def render_citizen_portal(data_service, shared_context):
    """
    Renders the citizen-friendly view of AirGuard AI.
    """
    selected_timestamp = shared_context["timestamp"]
    selected_location = shared_context["location"]
    snapshot = shared_context["snapshot"]
    aqi_res = snapshot["aqi_result"]
    cat_info = aqi_res["category_info"]
    instant_pollutants = snapshot["instant_pollutants"]
    station_info = snapshot["station_info"]

    # Citizen Header Card
    aqi_val = aqi_res["aqi"]
    cat_name = aqi_res["category"]
    cat_color = cat_info["color"]
    prom_p = aqi_res["prominent_pollutant"] or "Particulates"

    # Plain-language summary generation
    pm25_val = instant_pollutants.get("PM2.5") or 0.0
    pm10_val = instant_pollutants.get("PM10") or 0.0

    if cat_name in ["Good", "Satisfactory"]:
        summary_tone = "Clean air conditions today! The ambient air in this area is generally safe for all normal daily activities."
    elif cat_name == "Moderate":
        summary_tone = f"Air quality is Moderate in this area. {prom_p} levels are slightly elevated. Sensitive individuals should pace outdoor exertion."
    elif cat_name == "Poor":
        summary_tone = f"Air quality is Poor. Elevated {prom_p} can cause breathing discomfort on prolonged exposure. Consider wearing a mask outdoors."
    else:
        summary_tone = f"Air quality is {cat_name}! Significant pollution levels detected. Vulnerable individuals should avoid outdoor exertion."

    st.markdown(f"""
    <div style="background-color: {cat_info['bg_color']}; border-left: 8px solid {cat_color}; border-radius: 12px; padding: 22px 24px; margin-bottom: 22px; box-shadow: 0 2px 4px rgba(0,0,0,0.03);">
        <div style="font-size: 0.85rem; font-weight: 600; text-transform: uppercase; color: #475569; letter-spacing: 0.04em;">
            {snapshot['location_name']} · As of {selected_timestamp.strftime('%A, %d %B %Y at %I:%M %p')}
        </div>
        <div style="display: flex; align-items: baseline; gap: 20px; margin: 8px 0;">
            <div style="font-size: 3.4rem; font-weight: 800; color: {cat_color}; line-height: 1;">
                {aqi_val if aqi_val is not None else '--'}
            </div>
            <div>
                <span style="font-size: 1.8rem; font-weight: 700; color: #0F172A;">{cat_name}</span>
                <div style="font-size: 0.92rem; color: #475569;">Main air pollutant: <strong>{prom_p}</strong></div>
            </div>
        </div>
        <p style="font-size: 1.0rem; color: #1E293B; margin: 8px 0 0 0; line-height: 1.5; font-weight: 500;">
            {summary_tone}
        </p>
    </div>
    """, unsafe_allow_html=True)

    # 1. Citizen Health & Outdoor Activity Guidance
    st.markdown("### 🏃 Outdoor Activity & Health Recommendations")
    g_c1, g_c2, g_c3, g_c4 = st.columns(4)

    # Activity recommendations based on AQI
    if cat_name in ["Good", "Satisfactory"]:
        r_walk = ("✅ Safe for Walking", "Great conditions for morning walks and outdoor exercise.", "#10B981")
        r_kids = ("✅ Outdoor Play Allowed", "Children can freely play outdoors in parks.", "#10B981")
        r_vent = ("✅ Open Windows", "Good natural ventilation during daytime hours.", "#10B981")
        r_mask = ("ℹ️ No Mask Required", "Clean air levels for general public.", "#10B981")
    elif cat_name == "Moderate":
        r_walk = ("🟡 Caution for Seniors", "Walks are fine, but avoid heavily congested main roads.", "#F59E0B")
        r_kids = ("🟡 Normal Play", "Children can play outdoors, but avoid intense continuous sprints.", "#F59E0B")
        r_vent = ("🟡 Afternoon Ventilation", "Ventilate after 10 AM; keep closed during early morning inversion.", "#F59E0B")
        r_mask = ("ℹ️ Optional Mask", "Asthma or allergy patients should carry inhalers.", "#F59E0B")
    elif cat_name == "Poor":
        r_walk = ("🟠 Reduce Prolonged Walking", "Limit brisk walking near busy arterial roads to under 30 mins.", "#F97316")
        r_kids = ("🟠 Limit Outdoor Play", "Shift sports indoors or schedule late afternoon when dispersed.", "#F97316")
        r_vent = ("🟠 Keep Windows Closed", "Seal windows during morning and evening rush hours.", "#F97316")
        r_mask = ("😷 Wear N95 Mask", "Recommended when commuting through traffic corridors.", "#F97316")
    else:
        r_walk = ("🔴 Avoid Outdoor Walks", "Stay indoors; avoid strenuous physical exertion.", "#EF4444")
        r_kids = ("🔴 No Outdoor Play", "Keep children indoors to protect developing lungs.", "#EF4444")
        r_vent = ("🔴 Seal Windows", "Run indoor HEPA air purifiers if available.", "#EF4444")
        r_mask = ("😷 N95 Mask Mandatory", "Wear particulate respirator if stepping outdoors.", "#EF4444")

    for col, (title, desc, clr) in zip([g_c1, g_c2, g_c3, g_c4], [r_walk, r_kids, r_vent, r_mask]):
        with col:
            st.markdown(f"""
            <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-top: 4px solid {clr}; border-radius: 8px; padding: 14px; min-height: 120px;">
                <div style="font-weight: 700; font-size: 0.95rem; color: #0F172A;">{title}</div>
                <div style="font-size: 0.82rem; color: #475569; margin-top: 6px; line-height: 1.4;">{desc}</div>
            </div>
            """, unsafe_allow_html=True)

    # 2. Simple 24-Hour Forecast for Citizens
    st.markdown("---")
    st.markdown("### 🌤️ 24-Hour Air Quality Outlook")
    st.write("Will air pollution improve or get worse over the next 24 hours? Here is what our AI forecast indicates:")

    try:
        # Calibrate station offset
        citywide_snap = data_service.get_snapshot(selected_timestamp, "All Hyderabad (Citywide Average)")
        curr_city_pm25 = citywide_snap["instant_pollutants"].get("PM2.5") or 30.0
        curr_st_pm25 = instant_pollutants.get("PM2.5") or curr_city_pm25
        offset = curr_st_pm25 - curr_city_pm25 if not snapshot["is_citywide"] else 0.0

        fc = generate_24h_forecast(selected_timestamp, data_service.df_city_aligned, station_offset=offset, station_name=selected_location)
        fc_df = fc["forecast_df"]

        trend_pill = {
            "Improving": ("🍃 Pollution Expected to Improve", "#10B981", "#ECFDF5"),
            "Stable": ("⚖️ Pollution Expected to Remain Stable", "#0284C7", "#F0F9FF"),
            "Worsening": ("⚠️ Pollution Expected to Worsen", "#DC2626", "#FEF2F2")
        }.get(fc["trend"], ("⚖️ Pollution Expected to Remain Stable", "#0284C7", "#F0F9FF"))

        st.markdown(f"""
        <div style="display: inline-block; background-color: {trend_pill[2]}; border: 1px solid {trend_pill[1]}; color: {trend_pill[1]}; padding: 6px 14px; border-radius: 9999px; font-weight: 700; font-size: 0.9rem; margin-bottom: 12px;">
            {trend_pill[0]}
        </div>
        """, unsafe_allow_html=True)

        fc_c1, fc_c2 = st.columns([1.4, 1.0])
        with fc_c1:
            # Clean Matplotlib chart
            fig, ax = plt.subplots(figsize=(8.5, 3.8), facecolor="#F8FAFC")
            ax.set_facecolor("#FFFFFF")
            h_steps = fc_df["hour_step"].values
            preds = fc_df["predicted_pm25"].values

            ax.plot(h_steps, preds, color="#0284C7", linewidth=2.4, marker="o", markersize=4, label="Predicted PM2.5 (µg/m³)")
            ax.axhline(60, color="#84CC16", linestyle="--", alpha=0.7, label="Satisfactory Air (< 60)")
            ax.axhline(90, color="#F59E0B", linestyle="--", alpha=0.7, label="Moderate Threshold (< 90)")

            ax.set_title("Hourly PM2.5 Projection (Next 24 Hours)", fontsize=11, fontweight="bold", color="#0F172A", pad=10)
            ax.set_xlabel("Hours from now", fontsize=9, color="#475569")
            ax.set_ylabel("PM2.5 (µg/m³)", fontsize=9, color="#475569")
            ax.set_xticks([1, 4, 8, 12, 16, 20, 24])
            ax.set_xticklabels(["+1h", "+4h", "+8h", "+12h", "+16h", "+20h", "+24h"])
            ax.grid(True, linestyle="--", alpha=0.3, color="#CBD5E1")
            ax.legend(loc="upper right", fontsize=8, frameon=True)
            plt.tight_layout()
            st.pyplot(fig)
            plt.close()

        with fc_c2:
            st.markdown(f"""
            <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 16px;">
                <h5 style="margin-top: 0; color: #0F172A;">Forecast Highlights</h5>
                <ul style="font-size: 0.88rem; color: #334155; line-height: 1.6; padding-left: 18px;">
                    <li><strong>Current PM2.5:</strong> {fc['current_pm25']:.1f} µg/m³</li>
                    <li><strong>24-Hour Projected Average:</strong> {fc['mean_24h_predicted']:.1f} µg/m³</li>
                    <li><strong>Projected Peak:</strong> {fc['max_24h_predicted']:.1f} µg/m³</li>
                    <li><strong>Projected Cleanest Hour:</strong> {fc['min_24h_predicted']:.1f} µg/m³</li>
                </ul>
                <div style="font-size: 0.8rem; color: #64748B; margin-top: 10px;">
                    💡 <em>Tip: Air pollution in Hyderabad typically peaks late at night and in early morning due to calm winds and cool ground air.</em>
                </div>
            </div>
            """, unsafe_allow_html=True)
    except Exception as ex:
        st.info(f"Forecast engine: {ex}")

    # 3. Simple Pollutant Breakdown
    st.markdown("---")
    st.markdown("### 🧪 What Is In Your Air?")
    st.write("Concentrations of key air pollutants measured by the monitoring station:")

    p_cols = st.columns(6)
    pollutant_friendly = [
        {"name": "PM2.5", "label": "PM2.5 Fine Soot", "unit": "µg/m³", "desc": "Tiny particles from vehicle smoke and burning."},
        {"name": "PM10", "label": "PM10 Dust", "unit": "µg/m³", "desc": "Coarse dust from roads and construction."},
        {"name": "NO2", "label": "NO₂ Gas", "unit": "µg/m³", "desc": "Nitrogen dioxide from car and truck exhausts."},
        {"name": "SO2", "label": "SO₂ Fumes", "unit": "µg/m³", "desc": "Sulphur fumes from diesel engines and industry."},
        {"name": "CO", "label": "CO Gas", "unit": "mg/m³", "desc": "Carbon monoxide from incomplete fuel burning."},
        {"name": "O3", "label": "Ozone", "unit": "µg/m³", "desc": "Sunlight-driven ground smog formed during daytime."}
    ]

    for p_def, col in zip(pollutant_friendly, p_cols):
        with col:
            val = instant_pollutants.get(p_def["name"])
            val_txt = f"{val:.1f}" if (val is not None and p_def['name'] != 'CO') else (f"{val:.2f}" if val is not None else "Offline")
            st.markdown(f"""
            <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px; min-height: 110px;">
                <div style="font-size: 0.75rem; font-weight: 700; color: #64748B;">{p_def['label']}</div>
                <div style="font-size: 1.4rem; font-weight: 800; color: #0F172A; margin: 4px 0;">{val_txt} <span style="font-size: 0.72rem; font-weight: 500; color: #64748B;">{p_def['unit']}</span></div>
                <div style="font-size: 0.72rem; color: #64748B;">{p_def['desc']}</div>
            </div>
            """, unsafe_allow_html=True)

    # 4. Nearby Monitoring Stations & Citywide Hotspots
    st.markdown("---")
    st.markdown("### 📍 Nearby Stations & Hyderabad Hotspots at this Hour")
    hotspots = data_service.get_hotspot_rankings(selected_timestamp)
    
    near_c1, near_c2 = st.columns(2)
    with near_c1:
        st.markdown("##### Highest Pollution Areas in Hyderabad Right Now")
        for _, h in hotspots.head(3).iterrows():
            st.markdown(f"""
            <div style="background: #FFFFFF; border-left: 4px solid {h['category_color']}; border: 1px solid #E2E8F0; border-radius: 6px; padding: 10px 14px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>#{h['rank']} {h['station_name']}</strong>
                    <div style="font-size: 0.8rem; color: #475569;">Zone: {h['zone']} | PM2.5: {h['PM2.5']} µg/m³</div>
                </div>
                <span style="background: {h['category_color']}; color: #FFFFFF; padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 0.85rem;">
                    AQI {round(h['AQI']) if pd.notna(h['AQI']) else '--'}
                </span>
            </div>
            """, unsafe_allow_html=True)

    with near_c2:
        st.markdown("##### Cleanest Areas in Hyderabad Right Now")
        for _, h in hotspots.tail(3)[::-1].iterrows():
            st.markdown(f"""
            <div style="background: #FFFFFF; border-left: 4px solid {h['category_color']}; border: 1px solid #E2E8F0; border-radius: 6px; padding: 10px 14px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>#{h['rank']} {h['station_name']}</strong>
                    <div style="font-size: 0.8rem; color: #475569;">Zone: {h['zone']} | PM2.5: {h['PM2.5']} µg/m³</div>
                </div>
                <span style="background: {h['category_color']}; color: #FFFFFF; padding: 3px 8px; border-radius: 4px; font-weight: 700; font-size: 0.85rem;">
                    AQI {round(h['AQI']) if pd.notna(h['AQI']) else '--'}
                </span>
            </div>
            """, unsafe_allow_html=True)

    # Citizen Health Disclaimer
    st.markdown("""
    <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 16px; font-size: 0.8rem; color: #64748B; margin-top: 24px;">
        <strong>Notice for Citizens:</strong> This dashboard is an educational environmental intelligence tool using historical monitoring data from Telangana State Pollution Control Board (TSPCB) CAAQMS stations. Air quality measurements represent monitored intake points and may vary locally on specific streets. This platform does not provide individual medical diagnosis; individuals with chronic health conditions should follow their healthcare professional's medical advice.
    </div>
    """, unsafe_allow_html=True)
