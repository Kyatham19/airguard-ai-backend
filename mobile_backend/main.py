"""
AirGuard AI - Mobile Backend API Server
Built with FastAPI to power the React Native / Expo mobile application.
Reuses existing machine learning pipelines, CPCB AQI engines, and station datasets.
"""

import os
import sys
from pathlib import Path
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Ensure qubit_air and mobile_backend are on Python path
backend_dir = Path(__file__).resolve().parent
project_dir = backend_dir.parent
sys.path.insert(0, str(project_dir))
sys.path.insert(0, str(backend_dir))

from api.routes import router as api_router

app = FastAPI(
    title="AirGuard AI Mobile API",
    description="Backend API powering the AirGuard AI Citizen & Authority Mobile Applications for Hyderabad.",
    version="1.0.0"
)

# Enable CORS for public HTTPS mobile/web access and local Wi-Fi dev clients
raw_origins = os.environ.get("ALLOWED_ORIGINS", "*")
allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip()] if raw_origins != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Router
app.include_router(api_router)


@app.get("/")
def root():
    return {
        "service": "AirGuard AI Mobile Backend",
        "status": "online",
        "docs_url": "/docs",
        "api_prefix": "/api",
        "endpoints": [
            "/api/health",
            "/api/locations",
            "/api/stations",
            "/api/air-quality",
            "/api/hotspots",
            "/api/forecast",
            "/api/source-analysis",
            "/api/recommendations",
            "/api/spikes",
            "/api/mitigation-simulation"
        ]
    }


if __name__ == "__main__":
    # Bind to 0.0.0.0 using $PORT (cloud) or 8000 (local Wi-Fi)
    port = int(os.environ.get("PORT", 8000))
    print(f"Starting AirGuard AI Mobile Backend on http://0.0.0.0:{port} ...")
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
