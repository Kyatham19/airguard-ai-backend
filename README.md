# AirGuard AI 
### Predicting Pollution. Protecting Tomorrow.

AirGuard AI is an AI/ML-based air quality monitoring and prediction system focused on Hyderabad. It analyzes air quality data, identifies pollution hotspots and probable contributors, predicts future PM2.5 levels, and provides health recommendations.

## Objectives

- Monitor air quality across different localities.
- Identify pollution hotspots and probable pollution sources.
- Predict future pollution levels using Machine Learning.
- Provide health advisories and pollution mitigation recommendations.

## Features

- Locality-wise AQI monitoring.
- PM2.5 forecasting using historical data.
- Pollution hotspot identification.
- Probable pollution source analysis.
- Interactive maps and visualizations.
- Health recommendations and alerts.
- Web and mobile application support.

## Tech Stack

| Component | Technology |
|---|---|
| Programming Language | Python |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas, NumPy |
| Web Dashboard | Streamlit |
| Backend API | FastAPI |
| Mobile Application | React Native, Expo, TypeScript |
| Deployment | Render |

## System Workflow

```mermaid
flowchart TD
    A[Air Quality Data] --> B[Data Processing]
    B --> C[Machine Learning Model]
    C --> D[Pollution Prediction]
    B --> E[Hotspot and Source Analysis]
    D --> F[FastAPI Backend]
    E --> F
    F --> G[Streamlit Dashboard]
    F --> H[Mobile Application]
    G --> I[Visualizations and Insights]
    H --> J[AQI, Forecasts and Health Advice]
```

## Methodology

AirGuard AI uses historical and latest available air quality data to monitor pollution levels, identify probable pollution sources, detect hotspots, and predict future AQI using Machine Learning. The system provides interactive visualizations, health advisories, and pollution mitigation recommendations through a user-friendly mobile application.

## Prototype
<img width="1200" height="650" alt="White Blue and Grey Modern Startup Pitch Deck Presentation (1)" src="https://github.com/user-attachments/assets/43c1728d-4558-4b03-be33-3010192cd043" />


## How to Run

### 1. Clone the Repository

```bash
git clone https://github.com/Kyatham19/airguard-ai-backend.git
cd airguard-ai-backend
```

### 2. Run the FastAPI Backend

```bash
pip install -r mobile_backend/requirements.txt
uvicorn main:app --app-dir mobile_backend --host 0.0.0.0 --port 8000
```



### 3. Run the Dashboard

```bash
pip install -r requirements.txt
streamlit run app.py
```

### 4. Run the Mobile Application

```bash
cd mobile
npm install
npx expo start
```

Open Expo Go on your phone and scan the QR code.

## Production API

The backend is deployed on Render.

- API: https://airguard-ai-api.onrender.com
- API Documentation: https://airguard-ai-api.onrender.com/docs

## Future Scope

- Integrate automated real-time air quality data.
- Improve forecasting with LSTM, GRU, and Transformer models.
- Extend predictions to 48–72 hours.
- Include additional environmental and activity data.
- Expand the system to more cities.

## Limitations

- Prediction accuracy depends on data quality and availability.
- Pollution source analysis indicates probable contributors.
- Live data availability and update frequency depend on external sources.
- Forecasts are estimates and may differ from actual conditions.

## Conclusion

AirGuard AI combines air quality data, Machine Learning, and interactive applications to support pollution monitoring and prediction. It aims to improve environmental awareness and help users and decision-makers make informed choices.

---

**AirGuard AI — Predicting Pollution. Protecting Tomorrow.**
