from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict
import datetime

# --- Locations ---
class LocationBase(BaseModel):
    name: str
    latitude: float
    longitude: float
    country: Optional[str] = None
    admin1: Optional[str] = None
    timezone: Optional[str] = "UTC"
    elevation: Optional[float] = None
    population: Optional[int] = None

class LocationCreate(LocationBase):
    pass

class LocationOut(LocationBase):
    id: Optional[int] = None
    model_config = ConfigDict(from_attributes=True)

class SavedCityCreate(BaseModel):
    name: str
    country: Optional[str] = None
    latitude: float
    longitude: float
    timezone: Optional[str] = "UTC"
    notes: Optional[str] = None

class SavedCityOut(BaseModel):
    id: int
    name: str
    country: Optional[str] = None
    latitude: float
    longitude: float
    timezone: Optional[str] = None
    is_default: bool = False
    notes: Optional[str] = None
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- Weather ---
class CurrentWeatherOut(BaseModel):
    time: str
    temperature: float
    apparent_temperature: float
    relative_humidity: float
    dew_point: Optional[float] = None
    pressure: float
    surface_pressure: Optional[float] = None
    wind_speed: float
    wind_direction: float
    wind_gusts: float
    precipitation: float
    weather_code: int
    weather_description: str
    cloud_cover: float
    visibility: float
    uv_index: float
    is_day: int
    aqi: Optional[int] = None
    aqi_status: Optional[str] = None
    pm2_5: Optional[float] = None
    pm10: Optional[float] = None

class HourlyForecastItem(BaseModel):
    time: str
    temperature: float
    apparent_temperature: float
    relative_humidity: float
    precipitation_probability: float
    precipitation: float
    weather_code: int
    weather_description: str
    wind_speed: float
    wind_direction: float
    wind_gusts: float
    pressure: float
    uv_index: float
    visibility: float
    cloud_cover: float

class DailyForecastItem(BaseModel):
    date: str
    weather_code: int
    weather_description: str
    temp_max: float
    temp_min: float
    apparent_temp_max: float
    apparent_temp_min: float
    sunrise: str
    sunset: str
    uv_index_max: float
    precip_sum: float
    precip_probability_max: float
    wind_speed_max: float
    wind_direction_dominant: float

class AirQualityOut(BaseModel):
    us_aqi: int
    pm2_5: float
    pm10: float
    ozone: Optional[float] = None
    nitrogen_dioxide: Optional[float] = None
    carbon_monoxide: Optional[float] = None
    sulphur_dioxide: Optional[float] = None
    status: str
    recommendation: str

class WeatherOverviewOut(BaseModel):
    location: LocationOut
    current: CurrentWeatherOut
    hourly: List[HourlyForecastItem]
    daily: List[DailyForecastItem]
    air_quality: Optional[AirQualityOut] = None
    active_alerts: List[Dict[str, Any]] = []
    data_source: str = "Open-Meteo Professional Weather API"
    last_updated: str

# --- Climate Analytics ---
class MonthlyClimateOut(BaseModel):
    city_name: str
    latitude: float
    longitude: float
    year: int
    month: int
    month_name: str
    avg_temperature: float
    max_temperature: float
    min_temperature: float
    total_precipitation: float
    rainy_days: int
    max_daily_rainfall: float
    avg_humidity: float
    avg_wind_speed: float
    avg_pressure: float
    baseline_avg_temp: float
    baseline_total_precip: float
    temp_anomaly: float
    precip_anomaly_percent: float
    data_coverage: str
    calculation_method: str
    insights: List[str]
    daily_observations: List[Dict[str, Any]]

class ClimateFingerprintOut(BaseModel):
    city: str
    country: Optional[str] = None
    latitude: float
    longitude: float
    annual_avg_temp: float
    annual_total_precip: float
    seasonal_temp_variation: float
    avg_humidity: float
    avg_wind_speed: float
    hottest_period: str
    coldest_period: str
    wettest_period: str
    driest_period: str
    radar_scores: Dict[str, float]
    monthly_profiles: List[Dict[str, Any]]

# --- Comparison ---
class CityComparisonRequest(BaseModel):
    locations: List[Dict[str, Any]]

# --- Reports ---
class ReportGenerateRequest(BaseModel):
    city_name: str
    latitude: float
    longitude: float
    report_type: str
    start_date: str
    end_date: str
    export_format: str
    include_charts: bool = True
    include_anomalies: bool = True
    notes: Optional[str] = None

class ReportOut(BaseModel):
    id: int
    title: str
    report_type: str
    city_name: str
    start_date: str
    end_date: str
    export_format: str
    filename: str
    download_url: str
    file_size_bytes: int
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- Alerts ---
class AlertConfigCreate(BaseModel):
    name: str
    metric: str
    threshold: float
    unit: str
    enabled: bool = True
    severity: str = "warning"

class AlertConfigOut(BaseModel):
    id: int
    name: str
    metric: str
    threshold: float
    unit: str
    enabled: bool
    severity: str
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

class UserAlertOut(BaseModel):
    id: int
    title: str
    message: str
    severity: str
    location_name: str
    latitude: float
    longitude: float
    metric: Optional[str] = None
    value: Optional[float] = None
    threshold: Optional[float] = None
    is_read: bool
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- AI Assistant ---
class AssistantQueryRequest(BaseModel):
    query: str
    city_name: str
    latitude: float
    longitude: float
    context_data: Optional[Dict[str, Any]] = None

class AssistantResponseOut(BaseModel):
    query: str
    answer: str
    intent: str
    grounded_facts: List[str]
    citations: List[str]
    suggested_questions: List[str]
