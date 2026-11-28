from fastapi import APIRouter, Query, HTTPException
from datetime import datetime
from app.analytics.climate import climate_engine
from app.schemas.schemas import MonthlyClimateOut, ClimateFingerprintOut

router = APIRouter()

@router.get("/monthly", response_model=MonthlyClimateOut)
async def get_monthly_climate(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
    city_name: str = Query("Selected Location"),
    year: int = Query(None),
    month: int = Query(None, ge=1, le=12)
):
    now = datetime.utcnow()
    target_year = year or now.year
    target_month = month or now.month

    try:
        result = await climate_engine.analyze_month(
            latitude=latitude,
            longitude=longitude,
            city_name=city_name,
            year=target_year,
            month=target_month
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to calculate monthly climate analysis: {str(e)}")

@router.get("/fingerprint", response_model=ClimateFingerprintOut)
async def get_climate_fingerprint(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
    city_name: str = Query("Selected Location"),
    country: str = Query(None)
):
    try:
        result = await climate_engine.get_climate_fingerprint(
            latitude=latitude,
            longitude=longitude,
            city_name=city_name,
            country=country
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to compute climate fingerprint: {str(e)}")
