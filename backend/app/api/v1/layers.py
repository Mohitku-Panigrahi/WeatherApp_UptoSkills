from fastapi import APIRouter
from typing import List, Dict, Any
from datetime import datetime

router = APIRouter()

LAYERS_CONFIG = [
    {
        "id": "wind",
        "name": "Wind Streamlines & Velocity",
        "category": "Kinematics",
        "unit": "km/h",
        "default_opacity": 1.0,
        "is_active": True,
        "legend": [
            {"label": "0 - 10", "color": "#18324B"},
            {"label": "20 - 35", "color": "#20D9E8"},
            {"label": "55 - 70", "color": "#299CFF"},
            {"label": "100+", "color": "#F06565"}
        ],
        "attribution": "ECMWF Integrated Forecasting System 10m Wind Fields",
        "last_updated": datetime.utcnow().strftime("%H:%M UTC")
    },
    {
        "id": "rainfall",
        "name": "Precipitation & Radar Reflectivity",
        "category": "Hydrology",
        "unit": "mm/h",
        "default_opacity": 0.8,
        "is_active": True,
        "legend": [
            {"label": "0.1 - 2", "color": "#0055ff"},
            {"label": "4 - 8", "color": "#00d9e8"},
            {"label": "16 - 20", "color": "#f5b942"},
            {"label": "32+", "color": "#f06565"}
        ],
        "attribution": "RainViewer Weather Radar / Open-Meteo GFS Precipitation Grid",
        "last_updated": datetime.utcnow().strftime("%H:%M UTC")
    },
    {
        "id": "temperature",
        "name": "Surface Thermal Gradient",
        "category": "Thermodynamics",
        "unit": "°C",
        "default_opacity": 0.6,
        "is_active": True,
        "legend": [
            {"label": "-30°", "color": "#6366f1"},
            {"label": "0°", "color": "#20D9E8"},
            {"label": "21°", "color": "#35D39A"},
            {"label": "40°+", "color": "#F06565"}
        ],
        "attribution": "2m Air Temperature Analysis Grid",
        "last_updated": datetime.utcnow().strftime("%H:%M UTC")
    },
    {
        "id": "clouds",
        "name": "Cloud Cover & Optical Depth",
        "category": "Atmospheric",
        "unit": "%",
        "default_opacity": 0.5,
        "is_active": False,
        "legend": [
            {"label": "0 - 25%", "color": "rgba(255, 255, 255, 0.1)"},
            {"label": "25 - 60%", "color": "rgba(255, 255, 255, 0.3)"},
            {"label": "60 - 90%", "color": "rgba(255, 255, 255, 0.6)"},
            {"label": "100%", "color": "rgba(255, 255, 255, 0.9)"}
        ],
        "attribution": "EUMETSAT / GOES-East Infrared Atmospheric Sounder",
        "last_updated": datetime.utcnow().strftime("%H:%M UTC")
    },
    {
        "id": "pressure",
        "name": "Atmospheric Isobars (MSL)",
        "category": "Barometric",
        "unit": "hPa",
        "default_opacity": 0.6,
        "is_active": False,
        "legend": [
            {"label": "< 980", "color": "#F06565"},
            {"label": "1000 - 1013", "color": "#20D9E8"},
            {"label": "> 1030", "color": "#9A65F5"}
        ],
        "attribution": "Mean Sea Level Pressure Reanalysis",
        "last_updated": datetime.utcnow().strftime("%H:%M UTC")
    },
    {
        "id": "air_quality",
        "name": "Air Quality Index (AQI)",
        "category": "Environmental",
        "unit": "AQI",
        "default_opacity": 0.7,
        "is_active": False,
        "legend": [
            {"label": "0 - 50 Good", "color": "#35D39A"},
            {"label": "51 - 100 Mod", "color": "#F5B942"},
            {"label": "101 - 150 Unhealthy", "color": "#f97316"},
            {"label": "151+ Hazardous", "color": "#F06565"}
        ],
        "attribution": "Copernicus Atmosphere Monitoring Service (CAMS)",
        "last_updated": datetime.utcnow().strftime("%H:%M UTC")
    },
    {
        "id": "uv_index",
        "name": "Solar UV Radiation",
        "category": "Radiation",
        "unit": "UV",
        "default_opacity": 0.6,
        "is_active": False,
        "legend": [
            {"label": "1 - 2 Low", "color": "#35D39A"},
            {"label": "3 - 5 Mod", "color": "#F5B942"},
            {"label": "6 - 7 High", "color": "#f97316"},
            {"label": "8+ Extreme", "color": "#9A65F5"}
        ],
        "attribution": "NOAA Global UV Model & Ozone Forecast",
        "last_updated": datetime.utcnow().strftime("%H:%M UTC")
    }
]

@router.get("/config")
def get_layers_config():
    return {
        "status": "operational",
        "layers": LAYERS_CONFIG,
        "radar_feed": {
            "available": True,
            "provider": "RainViewer Real-Time Radar Protocol",
            "tile_url": "https://tilecache.rainviewer.com/v2/radar/{ts}/256/{z}/{x}/{y}/2/1_1.png"
        }
    }
