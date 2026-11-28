from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Dict, Any, List
from app.database.session import get_db
from app.schemas.schemas import WeatherOverviewOut, CurrentWeatherOut, HourlyForecastItem, DailyForecastItem, AirQualityOut, LocationOut
from app.providers.open_meteo import open_meteo_provider
from app.core.weather_codes import get_weather_info, get_aqi_classification
from app.services.alerts import alert_service

router = APIRouter()

@router.get("/overview", response_model=WeatherOverviewOut)
async def get_weather_overview(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
    city: str = Query("Selected Location"),
    country: str = Query(None),
    timezone: str = Query("auto"),
    db: Session = Depends(get_db)
):
    try:
        forecast_raw = await open_meteo_provider.get_forecast(latitude, longitude, timezone)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to retrieve weather data from provider: {str(e)}")

    aqi_raw = await open_meteo_provider.get_air_quality(latitude, longitude)

    # 1. Parse Current Weather
    c = forecast_raw.get("current", {})
    w_info = get_weather_info(c.get("weather_code", 0))

    # Parse Air Quality if available
    aqi_obj = None
    if aqi_raw and "current" in aqi_raw:
        aq_c = aqi_raw["current"]
        us_aqi = aq_c.get("us_aqi", 42) or 42
        status, rec = get_aqi_classification(us_aqi)
        aqi_obj = AirQualityOut(
            us_aqi=us_aqi,
            pm2_5=aq_c.get("pm2_5", 12.0) or 12.0,
            pm10=aq_c.get("pm10", 24.0) or 24.0,
            ozone=aq_c.get("ozone"),
            nitrogen_dioxide=aq_c.get("nitrogen_dioxide"),
            carbon_monoxide=aq_c.get("carbon_monoxide"),
            sulphur_dioxide=aq_c.get("sulphur_dioxide"),
            status=status,
            recommendation=rec
        )

    vis_km = 16.0
    # Approximate visibility from hourly if present
    h_vis = forecast_raw.get("hourly", {}).get("visibility", [])
    if h_vis and len(h_vis) > 0 and h_vis[0] is not None:
        vis_km = round(h_vis[0] / 1000.0, 1)

    # Dew point approximation: T - ((100 - RH) / 5)
    t = c.get("temperature_2m", 22.0)
    rh = c.get("relative_humidity_2m", 78.0)
    dew_point = round(t - ((100.0 - rh) / 5.0), 1)

    current_out = CurrentWeatherOut(
        time=c.get("time", datetime.utcnow().isoformat()),
        temperature=c.get("temperature_2m", 22.0),
        apparent_temperature=c.get("apparent_temperature", 21.0),
        relative_humidity=rh,
        dew_point=dew_point,
        pressure=c.get("pressure_msl", 1012.0),
        surface_pressure=c.get("surface_pressure", 1010.0),
        wind_speed=c.get("wind_speed_10m", 18.0),
        wind_direction=c.get("wind_direction_10m", 210.0),
        wind_gusts=c.get("wind_gusts_10m", 28.0),
        precipitation=c.get("precipitation", 0.0),
        weather_code=c.get("weather_code", 0),
        weather_description=w_info["description"],
        cloud_cover=c.get("cloud_cover", 20.0),
        visibility=vis_km,
        uv_index=c.get("uv_index", 5.0) or 5.0,
        is_day=c.get("is_day", 1),
        aqi=aqi_obj.us_aqi if aqi_obj else 42,
        aqi_status=aqi_obj.status if aqi_obj else "Good",
        pm2_5=aqi_obj.pm2_5 if aqi_obj else 12.0,
        pm10=aqi_obj.pm10 if aqi_obj else 24.0
    )

    # 2. Parse Hourly Forecast (Next 24 to 48 hours)
    h_data = forecast_raw.get("hourly", {})
    h_times = h_data.get("time", [])
    hourly_items: List[HourlyForecastItem] = []
    max_hours = min(48, len(h_times))
    for i in range(max_hours):
        code = h_data.get("weather_code", [])[i] if i < len(h_data.get("weather_code", [])) else 0
        info = get_weather_info(code)
        vis_val = (h_data.get("visibility", [])[i] / 1000.0) if i < len(h_data.get("visibility", [])) and h_data.get("visibility", [])[i] is not None else 10.0
        hourly_items.append(HourlyForecastItem(
            time=h_times[i],
            temperature=h_data.get("temperature_2m", [])[i] or 0.0,
            apparent_temperature=h_data.get("apparent_temperature", [])[i] or 0.0,
            relative_humidity=h_data.get("relative_humidity_2m", [])[i] or 50.0,
            precipitation_probability=h_data.get("precipitation_probability", [])[i] or 0.0,
            precipitation=h_data.get("precipitation", [])[i] or 0.0,
            weather_code=code,
            weather_description=info["description"],
            wind_speed=h_data.get("wind_speed_10m", [])[i] or 0.0,
            wind_direction=h_data.get("wind_direction_10m", [])[i] or 0.0,
            wind_gusts=h_data.get("wind_gusts_10m", [])[i] or 0.0,
            pressure=h_data.get("pressure_msl", [])[i] or 1013.0,
            uv_index=h_data.get("uv_index", [])[i] or 0.0,
            visibility=round(vis_val, 1),
            cloud_cover=h_data.get("cloud_cover", [])[i] or 0.0
        ))

    # 3. Parse Daily Forecast (7 to 10 days)
    d_data = forecast_raw.get("daily", {})
    d_times = d_data.get("time", [])
    daily_items: List[DailyForecastItem] = []
    for i in range(len(d_times)):
        code = d_data.get("weather_code", [])[i] if i < len(d_data.get("weather_code", [])) else 0
        info = get_weather_info(code)
        daily_items.append(DailyForecastItem(
            date=d_times[i],
            weather_code=code,
            weather_description=info["description"],
            temp_max=d_data.get("temperature_2m_max", [])[i] or 24.0,
            temp_min=d_data.get("temperature_2m_min", [])[i] or 16.0,
            apparent_temp_max=d_data.get("apparent_temperature_max", [])[i] or 24.0,
            apparent_temp_min=d_data.get("apparent_temperature_min", [])[i] or 16.0,
            sunrise=d_data.get("sunrise", [])[i] if i < len(d_data.get("sunrise", [])) else "06:00",
            sunset=d_data.get("sunset", [])[i] if i < len(d_data.get("sunset", [])) else "18:00",
            uv_index_max=d_data.get("uv_index_max", [])[i] or 5.0,
            precip_sum=d_data.get("precipitation_sum", [])[i] or 0.0,
            precip_probability_max=d_data.get("precipitation_probability_max", [])[i] or 0.0,
            wind_speed_max=d_data.get("wind_speed_10m_max", [])[i] or 15.0,
            wind_direction_dominant=d_data.get("wind_direction_10m_dominant", [])[i] or 180.0
        ))

    # 4. Evaluate Threshold Alerts
    alert_service.initialize_default_configs(db)
    active_alerts = alert_service.evaluate_weather(
        db=db,
        city_name=city,
        lat=latitude,
        lon=longitude,
        current_data={
            "temperature": current_out.temperature,
            "wind_speed": current_out.wind_speed,
            "precipitation": current_out.precipitation,
            "uv_index": current_out.uv_index,
            "aqi": aqi_obj.us_aqi if aqi_obj else None
        }
    )

    location_out = LocationOut(
        name=city,
        country=country,
        latitude=latitude,
        longitude=longitude,
        timezone=timezone
    )

    return WeatherOverviewOut(
        location=location_out,
        current=current_out,
        hourly=hourly_items,
        daily=daily_items,
        air_quality=aqi_obj,
        active_alerts=active_alerts,
        data_source="Open-Meteo High-Resolution Ensemble Models (ECMWF, GFS, ICON)",
        last_updated=datetime.utcnow().strftime("%H:%M UTC")
    )

@router.get("/history")
async def get_weather_history(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
    start_date: str = Query(..., description="YYYY-MM-DD"),
    end_date: str = Query(..., description="YYYY-MM-DD"),
    timezone: str = Query("auto")
):
    try:
        hist_raw = await open_meteo_provider.get_historical(
            latitude=latitude,
            longitude=longitude,
            start_date=start_date,
            end_date=end_date,
            timezone=timezone
        )
        return hist_raw
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to fetch historical archive: {str(e)}")

@router.get("/playback")
async def get_timeline_playback(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
    date: str = Query(None, description="YYYY-MM-DD (defaults to today)")
):
    """
    Returns 24-frame hourly time playback dataset for scrubber controls (00:00 to 23:00)
    with temperature, precipitation, wind, pressure, and cloud coverage.
    """
    today_str = datetime.utcnow().strftime("%Y-%m-%d")
    target_date = date or today_str

    try:
        if target_date < today_str:
            # Historical day
            raw = await open_meteo_provider.get_historical(latitude, longitude, target_date, target_date)
            hourly = raw.get("hourly", {})
        else:
            # Today or forecast
            raw = await open_meteo_provider.get_forecast(latitude, longitude)
            hourly = raw.get("hourly", {})
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Playback data unavailable: {str(e)}")

    times = hourly.get("time", [])
    temps = hourly.get("temperature_2m", [])
    precips = hourly.get("precipitation", [])
    winds = hourly.get("wind_speed_10m", [])
    pressures = hourly.get("pressure_msl", [])
    clouds = hourly.get("cloud_cover", [])

    frames = []
    # Filter for target_date
    for i, t in enumerate(times):
        if t.startswith(target_date):
            hour_str = t.split("T")[1][:5] if "T" in t else t
            frames.append({
                "time": t,
                "label": hour_str,
                "temperature": temps[i] if i < len(temps) else 20.0,
                "precipitation": precips[i] if i < len(precips) else 0.0,
                "wind_speed": winds[i] if i < len(winds) else 10.0,
                "pressure": pressures[i] if i < len(pressures) else 1013.0,
                "cloud_cover": clouds[i] if i < len(clouds) else 0.0
            })

    # If empty, take first 24 frames
    if not frames and times:
        for i in range(min(24, len(times))):
            t = times[i]
            hour_str = t.split("T")[1][:5] if "T" in t else f"{i:02d}:00"
            frames.append({
                "time": t,
                "label": hour_str,
                "temperature": temps[i] if i < len(temps) else 20.0,
                "precipitation": precips[i] if i < len(precips) else 0.0,
                "wind_speed": winds[i] if i < len(winds) else 10.0,
                "pressure": pressures[i] if i < len(pressures) else 1013.0,
                "cloud_cover": clouds[i] if i < len(clouds) else 0.0
            })

    return {
        "date": target_date,
        "frames": frames,
        "total_frames": len(frames)
    }
