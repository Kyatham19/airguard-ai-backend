"""
Landing Page UI Module - AirGuard AI Hyderabad.
Provides the dual-portal entry gate allowing users to enter either the Citizen Portal
or the Authority Command Center.
"""

import streamlit as st


def render_landing_page(data_service):
    """
    Renders the polished landing page for AirGuard AI.
    """
    min_dt, max_dt = data_service.get_date_bounds()

    # Hero Banner
    st.markdown("""
    <div style="text-align: center; padding: 40px 20px 20px 20px;">
        <span style="display: inline-block; background-color: #E0F2FE; color: #0369A1; font-weight: 700; font-size: 0.85rem; padding: 6px 14px; border-radius: 9999px; margin-bottom: 14px; border: 1px solid #BAE6FD;">
            🌿 HYDERABAD ENVIRONMENTAL INTELLIGENCE SYSTEM
        </span>
        <h1 style="font-size: 2.8rem; font-weight: 800; color: #0F172A; letter-spacing: -0.025em; margin: 0;">
            AirGuard AI
        </h1>
        <p style="font-size: 1.15rem; color: #475569; max-width: 680px; margin: 12px auto 0 auto; line-height: 1.6;">
            A unified date-and-location-based air pollution intelligence platform for Hyderabad. Powered by 14 continuous monitoring stations and 24-hour predictive machine learning.
        </p>
    </div>
    """, unsafe_allow_html=True)

    # Portal Selection Cards
    st.markdown("<div style='max-width: 960px; margin: 30px auto;'>", unsafe_allow_html=True)
    col_cit, col_auth = st.columns(2, gap="large")

    with col_cit:
        st.markdown("""
        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 26px 24px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); min-height: 380px; display: flex; flex-direction: column; justify-content: space-between;">
            <div>
                <div style="display: inline-block; background: #ECFDF5; border: 1px solid #A7F3D0; color: #059669; font-size: 0.8rem; font-weight: 700; padding: 4px 10px; border-radius: 6px; margin-bottom: 12px;">
                    FOR CITIZENS & FAMILIES
                </div>
                <h3 style="font-size: 1.55rem; font-weight: 700; color: #0F172A; margin: 0 0 10px 0;">
                    Citizen Portal
                </h3>
                <p style="font-size: 0.95rem; color: #475569; line-height: 1.5;">
                    Understand your air quality and protect your family's health with straightforward, approachable environmental guidance.
                </p>
                <ul style="font-size: 0.88rem; color: #334155; line-height: 1.6; padding-left: 20px; margin: 16px 0;">
                    <li>Neighborhood air quality & CPCB health category</li>
                    <li>Simple 24-hour pollution trajectory forecast</li>
                    <li>Outdoor exercise & children's play advisories</li>
                    <li>Health precautions & ventilation tips</li>
                    <li>Nearby hotspot and clean air area finder</li>
                </ul>
            </div>
        </div>
        """, unsafe_allow_html=True)
        if st.button("Enter Citizen Portal →", type="primary", use_container_width=True, key="btn_enter_citizen"):
            st.session_state["active_portal"] = "citizen"
            st.rerun()

    with col_auth:
        st.markdown("""
        <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px; padding: 26px 24px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); min-height: 380px; display: flex; flex-direction: column; justify-content: space-between;">
            <div>
                <div style="display: inline-block; background: #EFF6FF; border: 1px solid #BFDBFE; color: #1D4ED8; font-size: 0.8rem; font-weight: 700; padding: 4px 10px; border-radius: 6px; margin-bottom: 12px;">
                    FOR REGULATORS & MUNICIPAL BODIES
                </div>
                <h3 style="font-size: 1.55rem; font-weight: 700; color: #0F172A; margin: 0 0 10px 0;">
                    Authority Portal
                </h3>
                <p style="font-size: 0.95rem; color: #475569; line-height: 1.5;">
                    Command center for environmental regulators, traffic police, and municipal authorities to prioritize interventions.
                </p>
                <ul style="font-size: 0.88rem; color: #334155; line-height: 1.6; padding-left: 20px; margin: 16px 0;">
                    <li>Full 14-station spatial map & hotspot rankings</li>
                    <li>24-hour multi-horizon predictive forecasting</li>
                    <li>Abnormal pollution spike & episodic surge detection</li>
                    <li>Probable source stoichiometry & diagnostics</li>
                    <li>Interactive <strong>What-If Policy Mitigation Simulator</strong></li>
                </ul>
            </div>
        </div>
        """, unsafe_allow_html=True)
        if st.button("Enter Authority Command Center →", type="secondary", use_container_width=True, key="btn_enter_auth"):
            st.session_state["active_portal"] = "authority"
            st.rerun()

    st.markdown("</div>", unsafe_allow_html=True)

    # Platform Data Transparency Footer
    st.markdown(f"""
    <div style="max-width: 960px; margin: 40px auto 20px auto; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 18px 24px; display: flex; justify-content: space-around; text-align: center;">
        <div>
            <div style="font-size: 1.6rem; font-weight: 800; color: #0284C7;">14</div>
            <div style="font-size: 0.78rem; font-weight: 600; color: #64748B;">CAAQMS STATIONS</div>
        </div>
        <div style="border-left: 1px solid #E2E8F0;"></div>
        <div>
            <div style="font-size: 1.6rem; font-weight: 800; color: #0284C7;">8,742</div>
            <div style="font-size: 0.78rem; font-weight: 600; color: #64748B;">HOURLY RECORDS</div>
        </div>
        <div style="border-left: 1px solid #E2E8F0;"></div>
        <div>
            <div style="font-size: 1.6rem; font-weight: 800; color: #0284C7;">6</div>
            <div style="font-size: 0.78rem; font-weight: 600; color: #64748B;">CRITERIA POLLUTANTS</div>
        </div>
        <div style="border-left: 1px solid #E2E8F0;"></div>
        <div>
            <div style="font-size: 1.6rem; font-weight: 800; color: #0284C7;">365 Days</div>
            <div style="font-size: 0.78rem; font-weight: 600; color: #64748B;">HISTORICAL COVERAGE</div>
        </div>
    </div>
    """, unsafe_allow_html=True)

    st.markdown("""
    <div style="text-align: center; font-size: 0.8rem; color: #64748B; margin-top: 16px;">
        AirGuard AI uses official Telangana State Pollution Control Board (TSPCB) & CPCB CAAQMS monitoring records.<br>
        Historical Research & Demonstration Archive: Nov 29, 2025 to Nov 28, 2026.
    </div>
    """, unsafe_allow_html=True)
