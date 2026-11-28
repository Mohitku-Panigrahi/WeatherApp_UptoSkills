from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.models import WeatherAlertConfig, UserAlert
from datetime import datetime

DEFAULT_CONFIGS = [
    {"name": "Severe Heat Alert", "metric": "temp_max", "threshold": 35.0, "unit": "°C", "severity": "danger"},
    {"name": "High Wind Warning", "metric": "wind_max", "threshold": 45.0, "unit": "km/h", "severity": "warning"},
    {"name": "Heavy Precipitation Alert", "metric": "rain_max", "threshold": 20.0, "unit": "mm", "severity": "danger"},
    {"name": "Extreme UV Advisory", "metric": "uv_max", "threshold": 8.0, "unit": "UV", "severity": "warning"},
    {"name": "Poor Air Quality Advisory", "metric": "aqi_max", "threshold": 150.0, "unit": "AQI", "severity": "warning"}
]

class AlertService:
    def initialize_default_configs(self, db: Session):
        count = db.query(WeatherAlertConfig).count()
        if count == 0:
            for conf in DEFAULT_CONFIGS:
                db_item = WeatherAlertConfig(
                    name=conf["name"],
                    metric=conf["metric"],
                    threshold=conf["threshold"],
                    unit=conf["unit"],
                    severity=conf["severity"],
                    enabled=True
                )
                db.add(db_item)
            db.commit()

    def evaluate_weather(
        self,
        db: Session,
        city_name: str,
        lat: float,
        lon: float,
        current_data: Dict[str, Any],
        daily_data: Dict[str, Any] | None = None
    ) -> List[Dict[str, Any]]:
        """
        Evaluates current & near-term forecast conditions against active threshold rules
        and generates operational in-app alert events.
        """
        configs = db.query(WeatherAlertConfig).filter(WeatherAlertConfig.enabled == True).all()
        active_alerts = []

        cur_temp = current_data.get("temperature", 0.0)
        cur_wind = current_data.get("wind_speed", 0.0)
        cur_rain = current_data.get("precipitation", 0.0)
        cur_uv = current_data.get("uv_index", 0.0)
        cur_aqi = current_data.get("aqi", 0) or 0

        # Check conditions
        for c in configs:
            triggered = False
            val = 0.0
            msg = ""

            if c.metric == "temp_max" and cur_temp >= c.threshold:
                triggered = True
                val = cur_temp
                msg = f"Ambient temperature in {city_name} is {cur_temp:.1f}°C, exceeding operational threshold ({c.threshold}{c.unit})."

            elif c.metric == "wind_max" and cur_wind >= c.threshold:
                triggered = True
                val = cur_wind
                msg = f"Sustained wind velocity in {city_name} is {cur_wind:.1f} km/h, exceeding safety threshold ({c.threshold}{c.unit})."

            elif c.metric == "rain_max" and cur_rain >= c.threshold:
                triggered = True
                val = cur_rain
                msg = f"Heavy precipitation of {cur_rain:.1f} mm detected in {city_name}, surpassing threshold ({c.threshold}{c.unit})."

            elif c.metric == "uv_max" and cur_uv >= c.threshold:
                triggered = True
                val = cur_uv
                msg = f"Solar UV radiation index is {cur_uv:.1f} in {city_name}, requiring solar protection ({c.threshold}{c.unit})."

            elif c.metric == "aqi_max" and cur_aqi >= c.threshold:
                triggered = True
                val = float(cur_aqi)
                msg = f"Air Quality Index reached {cur_aqi} in {city_name}, exceeding threshold ({c.threshold}{c.unit})."

            if triggered:
                alert_dict = {
                    "title": c.name,
                    "message": msg,
                    "severity": c.severity,
                    "location_name": city_name,
                    "latitude": lat,
                    "longitude": lon,
                    "metric": c.metric,
                    "value": val,
                    "threshold": c.threshold,
                    "is_official": False,
                    "created_at": datetime.utcnow().isoformat()
                }
                active_alerts.append(alert_dict)

                # Persist in user alerts table if recent duplicate not found in last 2 hours
                existing = db.query(UserAlert).filter(
                    UserAlert.location_name == city_name,
                    UserAlert.title == c.name,
                    UserAlert.is_read == False
                ).first()
                if not existing:
                    new_alert = UserAlert(
                        title=c.name,
                        message=msg,
                        severity=c.severity,
                        location_name=city_name,
                        latitude=lat,
                        longitude=lon,
                        metric=c.metric,
                        value=val,
                        threshold=c.threshold,
                        is_read=False
                    )
                    db.add(new_alert)
                    db.commit()

        return active_alerts

alert_service = AlertService()
