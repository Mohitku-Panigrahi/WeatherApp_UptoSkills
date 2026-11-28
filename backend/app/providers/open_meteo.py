import httpx
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime
from app.providers.base import WeatherProviderBase
from app.core.weather_codes import get_weather_info, get_aqi_classification

logger = logging.getLogger(__name__)

class OpenMeteoProvider(WeatherProviderBase):
    def __init__(self):
        self.geocoding_url = "https://geocoding-api.open-meteo.com/v1/search"
        self.forecast_url = "https://api.open-meteo.com/v1/forecast"
        self.air_quality_url = "https://air-quality-api.open-meteo.com/v1/air-quality"
        self.archive_url = "https://archive-api.open-meteo.com/v1/archive"
        self.timeout = 15.0

    async def search_locations(self, query: str, count: int = 10) -> List[Dict[str, Any]]:
        if not query or len(query.strip()) < 2:
            return []
        params = {
            "name": query.strip(),
            "count": count,
            "language": "en",
            "format": "json"
        }
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                res = await client.get(self.geocoding_url, params=params)
                if res.status_code == 200:
                    data = res.json()
                    results = data.get("results", [])
                    return [
                        {
                            "name": item.get("name"),
                            "country": item.get("country"),
                            "admin1": item.get("admin1"),
                            "latitude": item.get("latitude"),
                            "longitude": item.get("longitude"),
                            "timezone": item.get("timezone", "UTC"),
                            "elevation": item.get("elevation"),
                            "population": item.get("population")
                        }
                        for item in results
                    ]
                return []
        except Exception as e:
            logger.error(f"Error searching locations for {query}: {e}")
            return []

    async def get_forecast(self, latitude: float, longitude: float, timezone: str = "auto") -> Dict[str, Any]:
        params = {
            "latitude": latitude,
            "longitude": longitude,
            "current": "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m",
            "hourly": "temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,pressure_msl,surface_pressure,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index",
            "daily": "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant",
            "timezone": timezone
        }
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                res = await client.get(self.forecast_url, params=params)
                res.raise_for_status()
                return res.json()
        except Exception as e:
            logger.error(f"Error fetching forecast for ({latitude}, {longitude}): {e}")
            raise

    async def get_air_quality(self, latitude: float, longitude: float) -> Optional[Dict[str, Any]]:
        params = {
            "latitude": latitude,
            "longitude": longitude,
            "current": "european_aqi,us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone",
            "timezone": "auto"
        }
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                res = await client.get(self.air_quality_url, params=params)
                if res.status_code == 200:
                    return res.json()
                return None
        except Exception as e:
            logger.warning(f"Air quality data unavailable for ({latitude}, {longitude}): {e}")
            return None

    async def get_historical(self, latitude: float, longitude: float, start_date: str, end_date: str, timezone: str = "auto") -> Dict[str, Any]:
        params = {
            "latitude": latitude,
            "longitude": longitude,
            "start_date": start_date,
            "end_date": end_date,
            "daily": "weather_code,temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,rain_sum,snowfall_sum,wind_speed_10m_max,wind_direction_10m_dominant",
            "hourly": "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,pressure_msl",
            "timezone": timezone
        }
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                res = await client.get(self.archive_url, params=params)
                res.raise_for_status()
                return res.json()
        except Exception as e:
            logger.error(f"Error fetching historical data for ({latitude}, {longitude}): {e}")
            raise

open_meteo_provider = OpenMeteoProvider()
