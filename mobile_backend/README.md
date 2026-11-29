# AirGuard AI - Mobile Backend API

FastAPI backend server exposing endpoints for the AirGuard AI React Native mobile application.

---

## 🚀 How to Run the Backend

From the project root:
```bash
cd qubit_air/mobile_backend
python main.py
```
Or with uvicorn directly:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

- Local Docs: `http://localhost:8000/docs`
- Network Docs (Wi-Fi): `http://192.168.1.81:8000/docs`

---

## 📡 Endpoints Summary

- `GET /api/health`: System health and dataset boundaries.
- `GET /api/locations`: Popular Hyderabad localities with nearest station mappings.
- `GET /api/stations`: 14 official TSPCB CAAQMS monitoring stations with verified coordinates.
- `GET /api/air-quality`: Snapshot, official CPCB AQI, and 6 criteria pollutants.
- `GET /api/hotspots`: Citywide station hotspot rankings with coordinates.
- `GET /api/forecast`: 24-hour hourly multi-horizon PM2.5 projections and ground-truth validation.
- `GET /api/source-analysis`: Diagnostic probable emission contributors.
- `GET /api/recommendations`: Citizen health advisories and municipal mitigation actions.
- `GET /api/spikes`: Acute localized episodic pollution surges.
- `POST /api/mitigation-simulation`: What-if policy intervention scenario simulator.
