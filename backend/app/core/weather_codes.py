WMO_CODE_MAP = {
    0: {"description": "Clear sky", "icon": "Sun", "condition": "Clear"},
    1: {"description": "Mainly clear", "icon": "SunCloud", "condition": "Partly Cloudy"},
    2: {"description": "Partly cloudy", "icon": "CloudSun", "condition": "Partly Cloudy"},
    3: {"description": "Overcast", "icon": "Cloud", "condition": "Overcast"},
    45: {"description": "Fog", "icon": "CloudFog", "condition": "Fog"},
    48: {"description": "Depositing rime fog", "icon": "CloudFog", "condition": "Fog"},
    51: {"description": "Light drizzle", "icon": "CloudDrizzle", "condition": "Drizzle"},
    53: {"description": "Moderate drizzle", "icon": "CloudDrizzle", "condition": "Drizzle"},
    55: {"description": "Dense drizzle", "icon": "CloudDrizzle", "condition": "Drizzle"},
    56: {"description": "Light freezing drizzle", "icon": "CloudSnow", "condition": "Freezing Rain"},
    57: {"description": "Dense freezing drizzle", "icon": "CloudSnow", "condition": "Freezing Rain"},
    61: {"description": "Slight rain", "icon": "CloudRain", "condition": "Rain"},
    63: {"description": "Moderate rain", "icon": "CloudRain", "condition": "Rain"},
    65: {"description": "Heavy rain", "icon": "CloudRain", "condition": "Heavy Rain"},
    66: {"description": "Light freezing rain", "icon": "CloudSnow", "condition": "Freezing Rain"},
    67: {"description": "Heavy freezing rain", "icon": "CloudSnow", "condition": "Freezing Rain"},
    71: {"description": "Slight snow fall", "icon": "CloudSnow", "condition": "Snow"},
    73: {"description": "Moderate snow fall", "icon": "CloudSnow", "condition": "Snow"},
    75: {"description": "Heavy snow fall", "icon": "CloudSnow", "condition": "Snow"},
    77: {"description": "Snow grains", "icon": "CloudSnow", "condition": "Snow"},
    80: {"description": "Slight rain showers", "icon": "CloudRain", "condition": "Showers"},
    81: {"description": "Moderate rain showers", "icon": "CloudRain", "condition": "Showers"},
    82: {"description": "Violent rain showers", "icon": "CloudLightning", "condition": "Showers"},
    85: {"description": "Slight snow showers", "icon": "CloudSnow", "condition": "Snow Showers"},
    86: {"description": "Heavy snow showers", "icon": "CloudSnow", "condition": "Snow Showers"},
    95: {"description": "Thunderstorm", "icon": "CloudLightning", "condition": "Thunderstorm"},
    96: {"description": "Thunderstorm with slight hail", "icon": "CloudLightning", "condition": "Severe Storm"},
    99: {"description": "Thunderstorm with heavy hail", "icon": "CloudLightning", "condition": "Severe Storm"},
}

def get_weather_info(code: int) -> dict:
    return WMO_CODE_MAP.get(code, {"description": "Unknown", "icon": "Cloud", "condition": "Variable"})

def get_aqi_classification(us_aqi: int) -> tuple[str, str]:
    if us_aqi <= 50:
        return "Good", "Air quality is satisfactory and poses little or no risk."
    elif us_aqi <= 100:
        return "Moderate", "Air quality is acceptable; sensitive individuals may experience mild effects."
    elif us_aqi <= 150:
        return "Unhealthy for Sensitive Groups", "General public not likely affected; sensitive groups may experience problems."
    elif us_aqi <= 200:
        return "Unhealthy", "Increased likelihood of adverse effects for everyone."
    elif us_aqi <= 300:
        return "Very Unhealthy", "Health alert: The risk of health effects is heightened for everyone."
    else:
        return "Hazardous", "Health warnings of emergency conditions. The entire population is more likely to be affected."
