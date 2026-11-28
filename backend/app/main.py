from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.core.config import settings
from app.database.session import init_db, SessionLocal
from app.services.alerts import alert_service
from app.api.v1 import locations, weather, layers, climate, compare, reports, alerts, assistant

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("meteo-intelligence")

# Ensure database tables exist immediately
init_db()

@asynccontextmanager
async def lifespan(app: FastAPI):
    db = SessionLocal()
    try:
        alert_service.initialize_default_configs(db)
    finally:
        db.close()
    logger.info("METEO INTELLIGENCE backend successfully initialized.")
    yield
    logger.info("METEO INTELLIGENCE shutting down.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Professional Weather Intelligence & Climate Analytics Platform API",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(locations.router, prefix=f"{settings.API_V1_STR}/locations", tags=["Locations"])
app.include_router(weather.router, prefix=f"{settings.API_V1_STR}/weather", tags=["Weather"])
app.include_router(layers.router, prefix=f"{settings.API_V1_STR}/layers", tags=["Layers"])
app.include_router(climate.router, prefix=f"{settings.API_V1_STR}/climate", tags=["Climate Analytics"])
app.include_router(compare.router, prefix=f"{settings.API_V1_STR}/compare", tags=["City Comparison"])
app.include_router(reports.router, prefix=f"{settings.API_V1_STR}/reports", tags=["Reports Studio"])
app.include_router(alerts.router, prefix=f"{settings.API_V1_STR}/alerts", tags=["Alerts & Notifications"])
app.include_router(assistant.router, prefix=f"{settings.API_V1_STR}/assistant", tags=["AI Weather Assistant"])

@app.get("/health")
def healthcheck():
    return {
        "status": "online",
        "system": settings.PROJECT_NAME,
        "version": settings.VERSION
    }

@app.get("/")
def root():
    return {
        "platform": settings.PROJECT_NAME,
        "tagline": "Built for Predictability. Designed for Intelligence.",
        "docs_url": "/docs",
        "api_v1": settings.API_V1_STR
    }
