from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.models.models import SavedCity, Location
from app.schemas.schemas import LocationOut, SavedCityCreate, SavedCityOut
from app.providers.open_meteo import open_meteo_provider

router = APIRouter()

DEFAULT_CITIES = [
    {"name": "New York", "country": "United States", "latitude": 40.7128, "longitude": -74.0060, "timezone": "America/New_York", "is_default": True},
    {"name": "London", "country": "United Kingdom", "latitude": 51.5074, "longitude": -0.1278, "timezone": "Europe/London", "is_default": False},
    {"name": "Tokyo", "country": "Japan", "latitude": 35.6762, "longitude": 139.6503, "timezone": "Asia/Tokyo", "is_default": False},
    {"name": "Paris", "country": "France", "latitude": 48.8566, "longitude": 2.3522, "timezone": "Europe/Paris", "is_default": False},
    {"name": "Sydney", "country": "Australia", "latitude": -33.8688, "longitude": 151.2093, "timezone": "Australia/Sydney", "is_default": False},
    {"name": "Dubai", "country": "United Arab Emirates", "latitude": 25.2048, "longitude": 55.2708, "timezone": "Asia/Dubai", "is_default": False},
]

@router.get("/search", response_model=List[LocationOut])
async def search_locations(query: str = Query(..., min_length=1)):
    results = await open_meteo_provider.search_locations(query)
    return results

@router.get("/saved", response_model=List[SavedCityOut])
def get_saved_cities(db: Session = Depends(get_db)):
    cities = db.query(SavedCity).order_by(SavedCity.is_default.desc(), SavedCity.created_at.asc()).all()
    if not cities:
        # Seed default cities on first run
        for c in DEFAULT_CITIES:
            new_c = SavedCity(
                name=c["name"],
                country=c["country"],
                latitude=c["latitude"],
                longitude=c["longitude"],
                timezone=c["timezone"],
                is_default=c["is_default"]
            )
            db.add(new_c)
        db.commit()
        cities = db.query(SavedCity).order_by(SavedCity.is_default.desc(), SavedCity.created_at.asc()).all()
    return cities

@router.post("/saved", response_model=SavedCityOut)
def add_saved_city(city: SavedCityCreate, db: Session = Depends(get_db)):
    # Check if city with same lat/lon exists
    existing = db.query(SavedCity).filter(
        SavedCity.name == city.name,
        SavedCity.latitude == city.latitude,
        SavedCity.longitude == city.longitude
    ).first()
    if existing:
        return existing

    new_city = SavedCity(
        name=city.name,
        country=city.country,
        latitude=city.latitude,
        longitude=city.longitude,
        timezone=city.timezone,
        is_default=False,
        notes=city.notes
    )
    db.add(new_city)
    db.commit()
    db.refresh(new_city)
    return new_city

@router.delete("/saved/{city_id}")
def delete_saved_city(city_id: int, db: Session = Depends(get_db)):
    city = db.query(SavedCity).filter(SavedCity.id == city_id).first()
    if not city:
        raise HTTPException(status_code=404, detail="City not found")
    db.delete(city)
    db.commit()
    return {"message": "City deleted successfully"}

@router.put("/saved/{city_id}/default")
def set_default_city(city_id: int, db: Session = Depends(get_db)):
    # Remove default flag from all
    db.query(SavedCity).update({SavedCity.is_default: False})
    city = db.query(SavedCity).filter(SavedCity.id == city_id).first()
    if not city:
        raise HTTPException(status_code=404, detail="City not found")
    city.is_default = True
    db.commit()
    return {"message": f"{city.name} set as default"}
