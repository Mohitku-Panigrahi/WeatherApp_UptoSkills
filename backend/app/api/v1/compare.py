from fastapi import APIRouter, HTTPException, Body
from typing import List, Dict, Any
from app.providers.open_meteo import open_meteo_provider
from app.core.weather_codes import get_weather_info
from app.analytics.climate import climate_engine
from datetime import datetime

router = APIRouter()

@router.post("/cities")
async def compare_cities(payload: Dict[str, Any] = Body(...)):
    """
    Compares 2 to 4 cities with genuine meteorological data:
    current weather, feels-like, wind, humidity, precipitation, and monthly anomalies.
    """
    locations = payload.get("locations", [])
    if not locations or len(locations) < 2:
        raise HTTPException(status_code=400, detail="At least 2 locations are required for comparison.")

    results = []
    now = datetime.utcnow()

    for loc in locations[:4]:  # limit to 4 cities
        name = loc.get("name", "Unknown")
        lat = loc.get("latitude")
        lon = loc.get("longitude")
        if lat is None or lon is None:
            continue

        try:
            forecast = await open_meteo_provider.get_forecast(lat, lon)
            cur = forecast.get("current", {})
            w_info = get_weather_info(cur.get("weather_code", 0))

            climate = await climate_engine.analyze_month(
                latitude=lat,
                longitude=lon,
                city_name=name,
                year=now.year,
                month=now.month
            )

            results.append({
                "city": name,
                "country": loc.get("country"),
                "latitude": lat,
                "longitude": lon,
                "temperature": cur.get("temperature_2m", 0.0),
                "apparent_temperature": cur.get("apparent_temperature", 0.0),
                "humidity": cur.get("relative_humidity_2m", 0.0),
                "wind_speed": cur.get("wind_speed_10m", 0.0),
                "wind_gusts": cur.get("wind_gusts_10m", 0.0),
                "pressure": cur.get("pressure_msl", 1013.0),
                "precipitation": cur.get("precipitation", 0.0),
                "condition": w_info["condition"],
                "description": w_info["description"],
                "uv_index": cur.get("uv_index", 3.0),
                "monthly_avg_temp": climate["avg_temperature"],
                "temp_anomaly": climate["temp_anomaly"],
                "monthly_precip": climate["total_precipitation"],
                "precip_anomaly_pct": climate["precip_anomaly_percent"]
            })
        except Exception as e:
            results.append({
                "city": name,
                "latitude": lat,
                "longitude": lon,
                "error": f"Failed to retrieve data: {str(e)}"
            })

    # Compute deltas if 2 cities
    deltas = {}
    if len(results) >= 2 and "error" not in results[0] and "error" not in results[1]:
        c1 = results[0]
        c2 = results[1]
        deltas = {
            "temp_diff": round(c1["temperature"] - c2["temperature"], 1),
            "humidity_diff": round(c1["humidity"] - c2["humidity"], 1),
            "wind_diff": round(c1["wind_speed"] - c2["wind_speed"], 1),
            "warmer_city": c1["city"] if c1["temperature"] > c2["temperature"] else c2["city"],
            "windier_city": c1["city"] if c1["wind_speed"] > c2["wind_speed"] else c2["city"]
        }

    return {
        "cities": results,
        "deltas": deltas,
        "comparison_time": datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")
    }
