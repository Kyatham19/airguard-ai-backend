# AirGuard AI 🌬️
### AI-Powered Air Quality Monitoring & Prediction

AirGuard AI is an AI and Machine Learning-based platform developed to monitor air quality across Hyderabad, predict future pollution levels, identify pollution hotspots, and provide environmental insights and health recommendations.

## Objectives
- Monitor air quality and pollutant levels across Hyderabad.
- Predict future PM2.5 concentrations using Machine Learning.
- Detect pollution hotspots and unusual pollution spikes.
- Identify probable pollution sources.
- Provide health guidance and mitigation insights.

## Features
- Locality-wise AQI monitoring
- PM2.5, PM10, NO₂, SO₂, CO and O₃ analysis
- Machine Learning-based PM2.5 forecasting
- Interactive air-quality map
- Pollution hotspot and spike detection
- Probable pollution source analysis
- Health and outdoor activity guidance
- Pollution mitigation simulator

## Tech Stack
| Category | Technologies |
|---|---|
| Programming | Python |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas, NumPy |
| Web Application | Streamlit |
| Backend | FastAPI, REST API |
| Mobile Application | React Native, Expo, TypeScript |
| Deployment | Render |

## System Flowchart

```mermaid
flowchart TD
    A[Historical Air Quality Data] --> B[Data Preprocessing]
    B --> C[Feature Engineering]
    C --> D[Machine Learning Model]
    D --> E[PM2.5 Forecasting]
    B --> F[AQI Calculation]
    F --> G[Pollution Analysis]
    E --> H[Hotspot and Spike Detection]
    G --> I[Probable Source Analysis]
    H --> J[Environmental Insights]
    I --> J
    J --> K[FastAPI Backend]
    K --> L[Streamlit Web App]
    K --> M[React Native Mobile App]
    J --> N[Health Guidance and Mitigation]
