"""
Actionable Environmental Mitigation and Public Health Advisory Engine for Hyderabad.
Generates tailored, context-specific mitigation protocols for municipal authorities,
traffic police, industrial regulators, and citizens based on location, dominant pollutant,
AQI severity, and 24-hour forecast trajectory.
"""

from typing import Dict, List, Any


def generate_mitigation_actions(
    aqi_category: str,
    prominent_pollutant: str,
    pollutants: Dict[str, float],
    probable_sources: List[Dict[str, Any]],
    forecast_trend: str,
    station_meta: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Generates structured, domain-specific actionable mitigation measures.
    """
    station_name = station_meta.get("station_name", "Hyderabad")
    area_type = station_meta.get("area_type", "")

    pm25 = pollutants.get("PM2.5") or 0.0
    pm10 = pollutants.get("PM10") or 0.0
    no2 = pollutants.get("NO2") or 0.0
    so2 = pollutants.get("SO2") or 0.0

    regulatory_actions = []
    traffic_actions = []
    industrial_actions = []
    public_health_actions = []

    source_names = [s["source"] for s in probable_sources]

    # 1. Particulate Matter & Dust Management
    if "Resuspended Road Dust & Construction Earthmoving" in source_names or pm10 > 100:
        regulatory_actions.extend([
            f"Deploy mechanical sweeping machines and water misting sprayers along arterial roads surrounding {station_name}.",
            "Enforce strict C&D (Construction and Demolition) waste containment: mandate wind-breaking green nets and moistening of earth piles.",
            "Cover all commercial dump trucks transporting sand, debris, or gravel with tarpaulins under municipal penalty."
        ])

    # 2. Traffic & Vehicular Emission Controls
    if "Vehicular Exhaust & Urban Traffic" in source_names or no2 > 35:
        traffic_actions.extend([
            f"Hyderabad Traffic Police alert: Deploy traffic marshals to synchronize signal cycles and relieve choke points around {station_name}.",
            "Conduct spot-checking for valid Pollution Under Control (PUC) certificates for diesel transport carriers.",
            "Reroute heavy multi-axle freight vehicles along the Outer Ring Road (ORR) rather than inner city arterial routes."
        ])

    # 3. Industrial Stack & Fuel Combustion Controls
    if "Industrial Emissions & Stationary Fuel Combustion" in source_names or so2 > 15:
        industrial_actions.extend([
            f"TSPCB Regional Officer tasking: Conduct unannounced flue gas stack surveillance and Continuous Emission Monitoring System (CEMS) audits in {station_name}.",
            "Verify compliance with approved fuels (ban petcoke and non-approved heavy residual fuel oils in industrial boilers).",
            "Mandate operational scrubbing systems and electrostatic precipitators for chemical and metallurgical units."
        ])

    # 4. Thermal Inversion & Nocturnal Dispersion Management
    if "Meteorological Nocturnal Inversion & Boundary Layer Trapping" in source_names:
        regulatory_actions.extend([
            "Issue anti-open burning directives: Strict ban on night-time leaf, refuse, and tyre burning by municipal sanitation and watchmen.",
            "Stagger morning road dust sweeping to after 09:00 AM once solar heating lifts the surface inversion layer."
        ])

    # 5. Public Health Advisories (Categorized by severity)
    if aqi_category in ["Poor", "Very Poor", "Severe"]:
        public_health_actions.extend([
            "Vulnerable populations (asthma, COPD, cardiac patients, children, and elderly) must restrict all outdoor physical activities.",
            "Wear N95/N99 particulate respirators if commuting through high-density traffic junctions.",
            "Maintain indoor air filtration or keep windows sealed during early morning hours (05:00 - 08:00 AM)."
        ])
    elif aqi_category == "Moderate":
        public_health_actions.extend([
            "Individuals with pre-existing respiratory or cardiovascular ailments should reduce prolonged strenuous exertion outdoors.",
            "Avoid walking or jogging directly adjacent to heavy-traffic corridors during morning peak hours."
        ])
    else:
        public_health_actions.append(
            "Air quality is within acceptable limits. Standard outdoor activities and sports may continue unhindered."
        )

    # 6. Forecast Trajectory Alert
    if forecast_trend == "Worsening":
        regulatory_actions.append(
            "⚠️ 24-Hour Predictive Alert: Air quality is forecast to deteriorate over the next 24 hours. Pre-emptive municipal dust suppression is recommended."
        )
    elif forecast_trend == "Improving":
        regulatory_actions.append(
            "✅ 24-Hour Predictive Alert: Meteorological ventilation is expected to improve ambient dispersion over the next 24 hours."
        )

    # Hotspot targeted check
    if station_name in ["Bollaram Industrial Area", "Zoo Park", "IDA Pashamylaram"]:
        regulatory_actions.append(
            f"Targeted Hotspot Protocol: {station_name} exhibits recurrent localized elevation. Prioritize dedicated inter-departmental task force inspection."
        )

    return {
        "regulatory_and_municipal": regulatory_actions[:4],
        "traffic_management": traffic_actions[:3],
        "industrial_surveillance": industrial_actions[:3],
        "public_health_advisory": public_health_actions[:3]
    }
