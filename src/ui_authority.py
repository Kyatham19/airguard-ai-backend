"""
Authority Portal UI Module - AirGuard AI Hyderabad.
Professional analytical dashboard for environmental regulators, municipal commissioners,
and traffic authorities featuring hotspot intelligence, spike detection, source diagnosis,
and what-if mitigation scenario simulation.
"""

import streamlit as st
import pandas as pd
import numpy as np
import pydeck as pdk
import matplotlib.pyplot as plt

from src.stations import STATIONS_CATALOG
from src.forecasting import generate_24h_forecast
from src.source_analysis import diagnose_probable_sources
from src.mitigation import generate_mitigation_actions
from src.spike_detection import scan_citywide_spikes, detect_station_spikes
from src.simulator import simulate_mitigation_scenario


def render_authority_portal(data_service, shared_context):
    """
    Renders the data-rich, analytical Authority Portal view.
    """
    selected_timestamp = shared_context["timestamp"]
    selected_location = shared_context["location"]
    snapshot = shared_context["snapshot"]
    aqi_res = snapshot["aqi_result"]
    cat_info = aqi_res["category_info"]
    instant_pollutants = snapshot["instant_pollutants"]
    station_info = snapshot["station_info"]

    # Authority Top Metrics Bar
    hotspots_df = data_service.get_hotspot_rankings(selected_timestamp)
    city_spikes = scan_citywide_spikes(data_service, selected_timestamp)

    top_hotspot = hotspots_df.iloc[0]
    avg_city_pm25 = hotspots_df["PM2.5"].dropna().mean()
    stations_online = hotspots_df["is_monitored"].sum()

    st.markdown("### 🏛️ Municipal & Environmental Command Center")
    m1, m2, m3, m4, m5 = st.columns(5)
    with m1:
        st.metric("Citywide Status", aqi_res["category"], f"AQI {aqi_res['aqi'] or '--'}")
    with m2:
        st.metric("Primary Hotspot", top_hotspot["station_name"], f"AQI {round(top_hotspot['AQI']) if pd.notna(top_hotspot['AQI']) else '--'}")
    with m3:
        st.metric("Avg PM2.5 Across City", f"{avg_city_pm25:.1f} µg/m³")
    with m4:
        st.metric("Active CAAQS Stations", f"{stations_online} / 14 Online")
    with m5:
        st.metric("Episodic Spike Alerts", f"{len(city_spikes)} Active Alert{'s' if len(city_spikes) != 1 else ''}", delta_color="inverse")

    # Episodic Spike Alert Callout
    if city_spikes:
        spike_text = " · ".join([f"**{sp['station']}**: {sp['label']} spiked to {sp['current_value']} {sp['unit']} (+{sp['excess_pct']}% above baseline)" for sp in city_spikes[:3]])
        st.markdown(f"""
        <div style="background-color: #FEF2F2; border-left: 5px solid #EF4444; border-radius: 6px; padding: 10px 14px; margin-bottom: 16px; font-size: 0.86rem; color: #991B1B;">
            🚨 <strong>ACUTE POLLUTION SPIKE WARNING:</strong> {spike_text}
        </div>
        """, unsafe_allow_html=True)

    # Authority Sub-Tabs
    sub_map, sub_forecast, sub_diagnostics, sub_simulator, sub_trends = st.tabs([
        "🗺️ Spatial Hotspots & Map",
        "📈 24h Predictive Horizon & Evaluation",
        "🔬 Source Diagnostics & Mitigation",
        "🎛️ What-If Policy Simulator",
        "📊 Historical Station Trends"
    ])

    # -------------------------------------------------------------
    # SUB-TAB 1: SPATIAL HOTSPOTS & MAP
    # -------------------------------------------------------------
    with sub_map:
        st.markdown("#### Hyderabad CAAQMS Station Network & Pollution Intensity")
        
        # Pydeck layer setup
        def hex_to_rgb(hex_code):
            hex_code = hex_code.lstrip('#')
            return [int(hex_code[i:i+2], 16) for i in (0, 2, 4)] + [200]

        map_data = hotspots_df.copy()
        map_data["color_rgb"] = map_data["category_color"].apply(hex_to_rgb)
        map_data["radius"] = map_data["AQI"].apply(lambda v: 800 + (min(v, 400) * 4) if pd.notna(v) else 600)
        map_data["pm25_txt"] = map_data["PM2.5"].apply(lambda v: f"{v:.1f} µg/m³" if pd.notna(v) else "Offline")
        map_data["pm10_txt"] = map_data["PM10"].apply(lambda v: f"{v:.1f} µg/m³" if pd.notna(v) else "Offline")
        map_data["aqi_txt"] = map_data["AQI"].apply(lambda v: f"{round(v)}" if pd.notna(v) else "N/A")

        layer = pdk.Layer(
            "ScatterplotLayer",
            data=map_data,
            get_position=["longitude", "latitude"],
            get_fill_color="color_rgb",
            get_radius="radius",
            pickable=True,
            opacity=0.88,
            stroked=True,
            get_line_color=[15, 23, 42, 255],
            line_width_min_pixels=2
        )

        view_state = pdk.ViewState(latitude=17.4400, longitude=78.4000, zoom=10.2, pitch=0)

        deck = pdk.Deck(
            layers=[layer],
            initial_view_state=view_state,
            tooltip={
                "html": """
                <div style="background-color: #0F172A; color: #FFFFFF; padding: 10px 14px; border-radius: 8px; font-family: sans-serif; font-size: 12px;">
                    <div style="font-weight: 700; font-size: 13px; color: #38BDF8;">#{rank} {station_name}</div>
                    <div style="color: #94A3B8; margin-bottom: 6px;">{zone} · {area_type}</div>
                    <div><strong>AQI:</strong> {aqi_txt} ({category})</div>
                    <div><strong>PM2.5:</strong> {pm25_txt} | <strong>PM10:</strong> {pm10_txt}</div>
                    <div><strong>Prominent:</strong> {prominent_pollutant}</div>
                </div>
                """,
                "style": {"zIndex": "1000"}
            },
            map_style="light"
        )
        st.pydeck_chart(deck)

        st.markdown("#### 📋 Hotspot Action Leaderboard")
        # Build comprehensive actionable hotspot table
        leaderboard_rows = []
        for _, row in hotspots_df.iterrows():
            s_name = row["station_name"]
            meta = STATIONS_CATALOG.get(s_name, {})
            # Quick diagnostic
            p_dict = {"PM2.5": row["PM2.5"], "PM10": row["PM10"], "NO2": row["NO2"], "SO2": row["SO2"], "CO": row["CO"], "O3": row["O3"]}
            diag = diagnose_probable_sources(p_dict, hour=selected_timestamp.hour, month=selected_timestamp.month, station_meta=meta)
            lead_src = diag["dominant_contributors"][0]["source"] if diag["dominant_contributors"] else "Ambient"
            conf = diag["dominant_contributors"][0]["confidence"] if diag["dominant_contributors"] else "Moderate"

            if row["AQI"] and row["AQI"] > 100:
                rec_action = f"Enforce dust misting & audit local stacks in {s_name}"
            elif "traffic" in lead_src.lower():
                rec_action = f"Deploy traffic marshals to relieve corridor choke points"
            else:
                rec_action = f"Routine surveillance; air within baseline limits"

            leaderboard_rows.append({
                "Rank": row["rank"],
                "Station Name": s_name,
                "Zone": row["zone"],
                "AQI": round(row["AQI"]) if pd.notna(row["AQI"]) else None,
                "Category": row["category"],
                "PM2.5 (µg/m³)": row["PM2.5"],
                "PM10 (µg/m³)": row["PM10"],
                "Dominant Pollutant": row["prominent_pollutant"],
                "Probable Contributor": lead_src,
                "Evidence": conf,
                "Recommended Action": rec_action
            })

        st.dataframe(pd.DataFrame(leaderboard_rows), use_container_width=True, hide_index=True)

    # -------------------------------------------------------------
    # SUB-TAB 2: PREDICTIVE HORIZON & EVALUATION
    # -------------------------------------------------------------
    with sub_forecast:
        st.markdown(f"#### 24-Hour Predictive Horizon: {selected_location}")
        
        try:
            citywide_snap = data_service.get_snapshot(selected_timestamp, "All Hyderabad (Citywide Average)")
            curr_city_pm25 = citywide_snap["instant_pollutants"].get("PM2.5") or 30.0
            curr_st_pm25 = instant_pollutants.get("PM2.5") or curr_city_pm25
            offset = curr_st_pm25 - curr_city_pm25 if not snapshot["is_citywide"] else 0.0

            fc = generate_24h_forecast(selected_timestamp, data_service.df_city_aligned, station_offset=offset, station_name=selected_location)
            fc_df = fc["forecast_df"]

            fc_c1, fc_c2, fc_c3 = st.columns(3)
            with fc_c1:
                st.metric("Base PM2.5 at t", f"{fc['current_pm25']:.1f} µg/m³")
            with fc_c2:
                st.metric("24h Projected Mean", f"{fc['mean_24h_predicted']:.1f} µg/m³", f"Trend: {fc['trend']}")
            with fc_c3:
                if fc["mae_vs_actual"] is not None:
                    st.metric("Evaluation vs Ground Truth", f"MAE: {fc['mae_vs_actual']:.2f} µg/m³", f"RMSE: {fc['rmse_vs_actual']:.2f} µg/m³")
                else:
                    st.metric("Evaluation Status", "Near Dataset End (Future Actuals Truncated)")

            # Matplotlib Clean Graph
            fig, ax = plt.subplots(figsize=(12, 4.2), facecolor="#F8FAFC")
            ax.set_facecolor("#FFFFFF")
            hours_steps = fc_df["hour_step"].values
            preds = fc_df["predicted_pm25"].values
            ax.plot(hours_steps, preds, color="#0284C7", marker="o", linewidth=2.2, label="Predicted PM2.5 (+1h to +24h)")

            has_actuals = fc_df["has_actual"].values
            if any(has_actuals):
                act_steps = hours_steps[has_actuals]
                act_vals = fc_df["actual_pm25"].values[has_actuals]
                ax.plot(act_steps, act_vals, color="#10B981", marker="s", linestyle="--", linewidth=2.0, label="Actual Ground Truth Observations (Future)")

            ax.axhline(fc['current_pm25'], color="#94A3B8", linestyle=":", label=f"Persistence Baseline (y_t = {fc['current_pm25']:.1f})")
            ax.set_title(f"Operational 24h Hourly Horizon vs Historical Ground Truth ({selected_timestamp.strftime('%d %b %Y, %H:%M')})", fontsize=11, fontweight="bold", color="#0F172A")
            ax.set_xlabel("Horizon (Hours Ahead)", fontsize=9, color="#475569")
            ax.set_ylabel("PM2.5 (µg/m³)", fontsize=9, color="#475569")
            ax.set_xticks(hours_steps)
            ax.set_xticklabels([f"+{h}h" for h in hours_steps], fontsize=8)
            ax.grid(True, linestyle="--", alpha=0.3, color="#CBD5E1")
            ax.legend(loc="upper right", frameon=True, fontsize=9)
            plt.tight_layout()
            st.pyplot(fig)
            plt.close()

            # Truncation notice if near end
            if not all(has_actuals):
                st.caption(f"ℹ️ Note: Ground truth comparison is available for {fc['actuals_count']} out of 24 future hours because the selected timestamp is near the end boundary of the historical archive (Nov 28, 2026). Nonexistent future data is never fabricated.")

            st.dataframe(fc_df[["horizon", "forecast_time_str", "predicted_pm25", "predicted_category", "actual_pm25"]], use_container_width=True, hide_index=True)
        except Exception as e:
            st.error(f"Prediction engine error: {e}")

    # -------------------------------------------------------------
    # SUB-TAB 3: SOURCE DIAGNOSTICS & MITIGATION
    # -------------------------------------------------------------
    with sub_diagnostics:
        st.markdown(f"#### Source Diagnostic Fingerprint: {selected_location}")
        
        diag = diagnose_probable_sources(
            instant_pollutants,
            hour=selected_timestamp.hour,
            month=selected_timestamp.month,
            station_meta=station_info
        )

        actions = generate_mitigation_actions(
            aqi_category=cat_info["name"],
            prominent_pollutant=aqi_res["prominent_pollutant"],
            pollutants=instant_pollutants,
            probable_sources=diag["dominant_contributors"],
            forecast_trend="Stable",
            station_meta=station_info
        )

        d_c1, d_c2 = st.columns([1.1, 1.0])
        with d_c1:
            st.markdown("##### 🔬 Probable Emission Contributors (Empirical Rules)")
            st.write(f"**PM2.5 / PM10 Coarse Ratio:** `{diag['coarse_fine_ratio']}` (High ratio $> 0.45$ implies fine combustion soot; low $< 0.35$ implies coarse mechanical road/construction dust).")

            for src in diag["dominant_contributors"]:
                st.markdown(f"""
                <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-left: 4px solid #0284C7; border-radius: 6px; padding: 12px; margin-bottom: 10px;">
                    <div style="font-weight: 700; color: #0F172A;">{src['source']} ({src['confidence']} Confidence)</div>
                    <div style="font-size: 0.82rem; color: #334155; margin: 4px 0;">{src['mechanism']}</div>
                    <ul style="font-size: 0.78rem; color: #64748B; margin: 0; padding-left: 16px;">
                        {''.join(f'<li>{e}</li>' for e in src['evidence'])}
                    </ul>
                </div>
                """, unsafe_allow_html=True)

            st.caption(diag["disclaimer"])

        with d_c2:
            st.markdown("##### 🛡️ Actionable Mitigation Directives")
            st.markdown("###### 🏛️ Municipal & Engineering")
            for act in actions["regulatory_and_municipal"]:
                st.markdown(f"- {act}")

            if actions["traffic_management"]:
                st.markdown("###### 🚦 Traffic & Fleet Police")
                for act in actions["traffic_management"]:
                    st.markdown(f"- {act}")

            if actions["industrial_surveillance"]:
                st.markdown("###### 🏭 TSPCB Industrial Surveillance")
                for act in actions["industrial_surveillance"]:
                    st.markdown(f"- {act}")

    # -------------------------------------------------------------
    # SUB-TAB 4: WHAT-IF POLICY SIMULATOR
    # -------------------------------------------------------------
    with sub_simulator:
        st.markdown("#### 🎛️ Mitigation What-If Policy Scenario Simulator")
        st.write(
            "Simulate hypothetical municipal and traffic interventions to explore potential reductions in air pollution. "
            "Adjust the policy levers below to estimate impacts on PM2.5, PM10, and overall AQI for the selected location."
        )

        sim_c1, sim_c2 = st.columns([1.1, 1.2])

        with sim_c1:
            st.markdown("##### Policy Levers")
            sim_traffic = st.slider("Vehicular Traffic Volume & Fleet Emission Cut (%)", 0, 50, 20, 5, help="e.g. Odd-even rationing, diesel truck bypass, signal synchronization")
            sim_dust = st.slider("Construction & Road Dust Suppression Enforcement (%)", 0, 60, 30, 5, help="e.g. Mechanical sweeping, continuous misting cannons, mandatory C&D enclosures")
            sim_ind = st.slider("Industrial Stack Scrubbing & Fuel Switching (%)", 0, 50, 15, 5, help="e.g. Flue gas desulphurization, banning non-approved petcoke boilers")

            sim_btn = st.button("Run Simulation Scenario", type="primary", use_container_width=True)

        with sim_c2:
            sim_res = simulate_mitigation_scenario(
                instant_pollutants,
                traffic_reduction_pct=sim_traffic,
                dust_suppression_pct=sim_dust,
                industrial_abatement_pct=sim_ind
            )

            base = sim_res["baseline"]
            sim = sim_res["simulated"]
            impact = sim_res["impact"]

            st.markdown("##### Simulated Scenario Outcomes")
            res_c1, res_c2, res_c3 = st.columns(3)
            with res_c1:
                st.metric(
                    "Simulated AQI",
                    f"{sim['aqi']}",
                    f"-{impact['aqi_reduction']} pts ({impact['aqi_reduction_pct']}%)",
                    delta_color="inverse"
                )
            with res_c2:
                st.metric(
                    "Simulated PM2.5",
                    f"{sim['pollutants']['PM2.5']:.1f} µg/m³",
                    f"-{impact['pm25_reduction']:.1f} µg/m³",
                    delta_color="inverse"
                )
            with res_c3:
                st.metric(
                    "Simulated PM10",
                    f"{sim['pollutants']['PM10']:.1f} µg/m³",
                    f"-{impact['pm10_reduction']:.1f} µg/m³",
                    delta_color="inverse"
                )

            # Category shift callout
            if impact["category_improved"]:
                st.success(f"🎉 **Health Category Improvement:** Projected to improve from **{base['category']}** to **{sim['category']}**.")
            else:
                st.info(f"Health Category remains **{sim['category']}**, but baseline exposure is reduced by {impact['aqi_reduction_pct']}%.")

            # Comparative table
            comp_data = [
                {"Pollutant": "PM2.5 (µg/m³)", "Baseline": base['pollutants'].get('PM2.5'), "Simulated": sim['pollutants']['PM2.5'], "Reduction": f"-{impact['pm25_reduction']:.1f}"},
                {"Pollutant": "PM10 (µg/m³)", "Baseline": base['pollutants'].get('PM10'), "Simulated": sim['pollutants']['PM10'], "Reduction": f"-{impact['pm10_reduction']:.1f}"},
                {"Pollutant": "NO₂ (µg/m³)", "Baseline": base['pollutants'].get('NO2'), "Simulated": sim['pollutants']['NO2'], "Reduction": f"-{round((base['pollutants'].get('NO2') or 0) - sim['pollutants']['NO2'], 1)}"},
                {"Pollutant": "SO₂ (µg/m³)", "Baseline": base['pollutants'].get('SO2'), "Simulated": sim['pollutants']['SO2'], "Reduction": f"-{round((base['pollutants'].get('SO2') or 0) - sim['pollutants']['SO2'], 1)}"}
            ]
            st.table(pd.DataFrame(comp_data))

        st.caption(f"⚠️ {sim_res['disclaimer']}")

    # -------------------------------------------------------------
    # SUB-TAB 5: HISTORICAL STATION TRENDS
    # -------------------------------------------------------------
    with sub_trends:
        st.markdown(f"#### Multi-Day Historical Trends: {selected_location}")
        hist_window = st.selectbox("Historical Trend Window", [24, 72, 168], index=1, format_func=lambda h: f"Past {h} Hours ({h//24} Days)")
        df_hist = data_service.get_timeseries_history(selected_location, selected_timestamp, hours=hist_window)

        if not df_hist.empty:
            st.markdown("##### Particulate Concentrations (PM2.5 & PM10)")
            st.line_chart(df_hist[["PM2.5", "PM10"]].dropna(how="all"))

            st.markdown("##### Combustion & Industrial Gases (NO₂, SO₂, CO)")
            st.line_chart(df_hist[["NO2", "SO2"]].dropna(how="all"))
        else:
            st.warning("Insufficient continuous records for this station window.")
