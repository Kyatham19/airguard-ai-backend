# AirGuard AI | Hyderabad Environmental & Predictive Intelligence Platform

AirGuard AI is a unified, dual-portal air quality monitoring, hotspot analysis, and 24-hour predictive intelligence system engineered for Hyderabad.

The platform provides **two specialized user portals inside a single Streamlit application**, sharing the same underlying data pipelines, trained machine learning models, official CPCB AQI algorithms, and spatial station networks.

---

## 🏛️ System Architecture: Dual-Portal Design

```text
                               ┌────────────────────────────────────────────────────────┐
                               │                     AirGuard AI                        │
                               │                Interactive Landing Page                │
                               └───────────┬────────────────────────────────┬───────────┘
                                           │                                │
                       ┌───────────────────▼───────────┐        ┌───────────▼───────────────────┐
                       │        Citizen Portal         │        │       Authority Portal        │
                       │ "Understand your air quality" │        │ "Pollution Intelligence Cmd"  │
                       └───────────────────┬───────────┘        └───────────┬───────────────────┘
                                           │                                │
                                           └────────────────┬───────────────┘
                                                            │
    ┌───────────────────────────────────────────────────────▼───────────────────────────────────────────────────────┐
    │                                            Shared Foundation Layer                                            │
    │  • 14 Verified TSPCB CAAQMS Stations            • Official CPCB Indian NAQI Engine (24h/8h Averaging)        │
    │  • 24-Hour Multi-Horizon Predictive ML Model    • Continuous Historical Time-Series Archive (8,742 Hours)    │
    │  • Diagnostic Stoichiometric Source Attribution • What-If Policy Mitigation Scenario Simulator                │
    └───────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 👤 Portal 1: Citizen Portal
*Target Audience: Residents, families, daily commuters, and vulnerable health groups.*

- **Approachable & Plain Language**: Communicates air quality clearly without exposing confusing loss curves, feature trees, or hyperparameter tables.
- **Locality Proximity Finder**: Allows citizens to select their neighborhood (e.g., *Hitec City, Kukatpally, Banjara Hills, Gachibowli, Charminar, Begumpet*) and automatically links to the nearest CAAQMS station via Haversine geodesic search.
- **Health Precaution Cards**: Tailored advisories for outdoor exercise, walking, children's outdoor play, and morning vs afternoon window ventilation.
- **Simplified 24-Hour Outlook**: Visual trajectory indicating whether pollution is expected to **Improve 🍃**, **Remain Stable ⚖️**, or **Worsen ⚠️** over the next 24 hours.
- **Nearby Clean Air & Hotspots**: Instant lookup of the cleanest and most polluted areas across the city.
- **Transparent Boundaries**: Clearly marked as a historical demonstration archive (Nov 29, 2025 – Nov 28, 2026); does not provide medical diagnoses or claim micro-scale street precision.

---

## ⚙️ Portal 2: Authority Command Center
*Target Audience: Environmental regulators (TSPCB/CPCB), GHMC municipal commissioners, and Hyderabad Traffic Police.*

- **14-Station Spatial Map**: Interactive `pydeck` scatterplot mapping all official CAAQMS stations with verified latitude/longitude coordinates and dynamic CPCB color pins.
- **Citywide Hotspot Action Leaderboard**: Ranked table sorting stations from Rank 1 (critical hotspot) to Rank 14, providing zone context, dominant pollutant, confidence rating, and recommended inspection actions.
- **Abnormal Pollution Spike Detection**: Automated statistical anomaly engine comparing current pollutant levels against each station's 72-hour moving baseline ($z$-score $> 1.8$, $> 45\%$ surge) to flag acute localized burning or industrial puffs.
- **24-Hour Multi-Horizon Forecast & Ground Truth Evaluation**: Hour-by-hour predictions ($+1\text{h}$ to $+24\text{h}$) evaluated directly against historical ground truth observations (reporting window MAE & RMSE). Near-dataset boundaries are gracefully truncated without fabricating synthetic data.
- **Probable Source Attribution**: Diagnostic analysis combining fine/coarse ratios ($\text{PM}_{2.5}/\text{PM}_{10}$), rush-hour commute periods, and station zoning (industrial, traffic corridor, green campus). Output is strictly designated as *Probable Contributors*, not causal apportionment.
- **🎛️ What-If Policy Mitigation Simulator**:
  - Interactive policy sliders:
    - *Vehicular Traffic Volume & Fleet Emissions Cut (0–50%)*
    - *Construction & Road Dust Suppression Enforcement (0–60%)*
    - *Industrial Stack Scrubbing & Fuel Switching (0–50%)*
  - Projects simulated scenario impacts on $\text{PM}_{2.5}$, $\text{PM}_{10}$, and overall AQI, complete with health category transitions.
  - Strictly labeled as an exploratory sensitivity scenario, not a validated causal dispersion simulation.

---

## 🔬 Rigorous CPCB Indian NAQI Compliance

1. **Pollutant Averaging Standards**:
   - Trailing 24-hour averages for $\text{PM}_{2.5}$, $\text{PM}_{10}$, $\text{NO}_2$, $\text{SO}_2$ ($\ge 16$ hours required).
   - Trailing 8-hour averages for $\text{CO}$ ($\text{mg/m}^3$) and $\text{O}_3$ ($\mu\text{g/m}^3$) ($\ge 6$ hours required).
2. **Data Sufficiency Rule**: Requires $\ge 3$ criteria pollutants with at least one particulate matter ($\text{PM}_{2.5}$ or $\text{PM}_{10}$).
3. **Sub-Index Formula**: Piecewise linear interpolation across the 6 standard CPCB breakpoint bands.
4. **Transparent Status**: Automatically distinguishes between **Official CPCB Standard AQI** (when full rolling windows are present) and **Estimated 1-Hour Pseudo-AQI (Approximation)**.

---

## 📂 Project Organization

```text
qubit_air/
├── data/
│   ├── processed/
│   │   ├── hyderabad_hourly_citywide_six_pollutants.csv
│   │   └── hyderabad_hourly_station_level_six_pollutants.csv
│   └── raw/
│       ├── hyderabad-PM2.5-hourly-2025-11-29-to-2026-11-28.csv
│       └── ... (PM10, NO2, SO2, CO, O3)
├── models/
│   ├── pm25_24h_forecaster.joblib           # Single-horizon baseline model
│   ├── pm25_multi_horizon_forecaster.joblib # Full 24-hour multi-output model
│   ├── model_evaluation_report.json         # Out-of-time test metrics report
│   └── pm25_forecast_performance.png        # Test set validation curves
├── src/                                     # Core Shared Analytics & ML Engine
│   ├── __init__.py
│   ├── ui_landing.py       # Dual-portal entry landing page
│   ├── ui_citizen.py       # Citizen Portal view (health advisories, simple forecast)
│   ├── ui_authority.py     # Authority Command Center (hotspots, map, simulator)
│   ├── simulator.py        # Mitigation what-if policy scenario simulator
│   ├── spike_detection.py  # Statistical abnormal pollution surge detector
│   ├── aqi.py              # Official CPCB NAQI calculation engine
│   ├── stations.py         # 14 CAAQMS coordinates & locality proximity search
│   ├── data_service.py     # Shared data loading, indexing, rolling averages
│   ├── forecasting.py      # 24-hour historical multi-horizon forecasting
│   ├── source_analysis.py  # Diagnostic probable source attribution
│   ├── mitigation.py       # Tailored regulatory and public health actions
│   ├── features.py         # 44-feature engineering pipeline
│   ├── train.py            # Model training & benchmark evaluation
│   └── predict.py          # Standalone CLI prediction script
├── mobile_backend/         # Python FastAPI REST API (reusing src/ logic)
│   ├── api/
│   │   └── routes.py       # 10 REST endpoints (AQI, forecasts, hotspots, simulator)
│   ├── main.py             # FastAPI app with CORS & lifespan initialization
│   ├── requirements.txt    # FastAPI, uvicorn dependencies
│   └── README.md
├── mobile/                 # React Native / Expo Mobile Frontend
│   ├── app/                # Expo Router file-based screens
│   │   ├── _layout.tsx     # Root Stack Layout
│   │   ├── index.tsx       # Landing Screen with Portal selection & Wi-Fi IP config
│   │   ├── citizen/        # Citizen Portal Screen
│   │   └── authority/      # Authority Command Center Screen
│   ├── components/         # Reusable TypeScript UI components
│   │   ├── AQIBanner.tsx       # CPCB Hero AQI card with dynamic colors
│   │   ├── PollutantGrid.tsx   # 6 Criteria Pollutants with citizen descriptions
│   │   ├── ForecastCard.tsx    # 24-hour PM2.5 trajectory with ground truth evaluation
│   │   ├── HealthGuidance.tsx  # Outdoor & health precautions
│   │   ├── HotspotList.tsx     # Ranked CAAQMS stations list
│   │   ├── SpikeAlertCard.tsx  # Episodic acute surge alerts
│   │   ├── StationMap.tsx      # Interactive SVG Hyderabad Map (14 verified stations)
│   │   ├── ControlBar.tsx      # Date, hour, and locality picker modals
│   │   └── SimulatorModal.tsx  # What-if mitigation policy scenario simulator
│   ├── constants/          # Official CPCB colors & config (IP: 192.168.1.81)
│   ├── services/api.ts     # Resilient REST client with timeout handling
│   ├── types/api.ts        # Comprehensive TypeScript interfaces
│   ├── package.json
│   └── tsconfig.json
├── app.py                  # Main Streamlit web application controller
├── requirements.txt        # Web dependencies
└── README.md
```

---

## 📱 Mobile App (React Native + Expo + FastAPI)

AirGuard AI includes a native mobile application built with **React Native**, **Expo SDK 52**, and **TypeScript**, powered by a lightweight **FastAPI** backend that reuses the shared ML, AQI, and simulation logic.

### 1. Start the FastAPI Backend
In your terminal, launch the backend on your local network:
```bash
cd qubit_air/mobile_backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
The API documentation is accessible at **`http://localhost:8000/docs`** or **`http://192.168.1.81:8000/docs`**.

### 2. Configure Wi-Fi Connection
- Your computer's current local Wi-Fi IP address is configured by default: **`http://192.168.1.81:8000`**.
- Ensure your Android phone and development computer are connected to the **same Wi-Fi network**.
- You can also update the backend IP directly inside the mobile app by tapping **"⚙️ Backend: http://192.168.1.81:8000"** on the landing screen.

### 3. Launch Expo on Mobile
In a second terminal:
```bash
cd qubit_air/mobile
npx expo start
```
- Open the **Expo Go** app on your Android phone.
- Scan the QR code displayed in the terminal.
- The app will load instantly and stream live intelligence from the FastAPI server!

---

## 🖥️ Streamlit Web Application

To run the full web version simultaneously:
```bash
cd qubit_air
streamlit run app.py --server.port 8501
```
Open **`http://localhost:8501`** in your browser.
