# AirGuard AI FastAPI Backend — Hugging Face Spaces (Docker SDK)
FROM python:3.11-slim

# Create non-root user required by Hugging Face Spaces (UID 1000)
RUN useradd -m -u 1000 user

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH \
    PORT=7860

WORKDIR /app

# Install backend dependencies first for layer caching
COPY --chown=user mobile_backend/requirements.txt /app/mobile_backend/requirements.txt
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r /app/mobile_backend/requirements.txt

# Copy only the runtime backend, shared analytics core, processed datasets, and trained model
COPY --chown=user mobile_backend/ /app/mobile_backend/
COPY --chown=user src/ /app/src/
COPY --chown=user data/processed/ /app/data/processed/
COPY --chown=user models/pm25_multi_horizon_forecaster.joblib /app/models/pm25_multi_horizon_forecaster.joblib

USER user
WORKDIR /app/mobile_backend

EXPOSE 7860

# Single worker keeps RAM ~180-230 MB and avoids duplicating DataFrames/models
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-7860} --workers 1"]
