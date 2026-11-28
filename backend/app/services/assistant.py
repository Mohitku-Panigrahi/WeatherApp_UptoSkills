import re
from typing import Dict, Any, List
from datetime import datetime, timedelta
import calendar
from app.providers.open_meteo import open_meteo_provider
from app.analytics.climate import climate_engine

class WeatherAssistantService:
    async def process_query(
        self,
        query: str,
        city_name: str,
        latitude: float,
        longitude: float,
        context_data: Dict[str, Any] | None = None
    ) -> Dict[str, Any]:
        """
        Processes meteorological queries using deterministic analysis on genuine retrieved data.
        Returns verifiable facts, precise metrics, citations, and follow-up prompts.
        """
        q = query.lower().strip()

        # 1. Fetch current forecast data if not provided in context
        forecast_data = context_data.get("forecast") if context_data else None
        if not forecast_data:
            try:
                forecast_data = await open_meteo_provider.get_forecast(latitude, longitude)
            except Exception as e:
                return {
                    "query": query,
                    "answer": f"Unable to retrieve current meteorological data for {city_name}. Error: {str(e)}",
                    "intent": "error",
                    "grounded_facts": [],
                    "citations": ["Open-Meteo API connection failure"],
                    "suggested_questions": ["What is the current temperature?", "Will it rain today?"]
                }

        current = forecast_data.get("current", {})
        daily = forecast_data.get("daily", {})
        hourly = forecast_data.get("hourly", {})

        # --- Intent: Rain tomorrow / precipitation ---
        if "rain tomorrow" in q or "raining tomorrow" in q or "precipitation tomorrow" in q:
            dates = daily.get("time", [])
            rain_sums = daily.get("precipitation_sum", [])
            prob_maxs = daily.get("precipitation_probability_max", [])
            descriptions = daily.get("weather_code", [])

            if len(dates) >= 2:
                tomorrow_date = dates[1]
                t_rain = rain_sums[1] if len(rain_sums) > 1 else 0.0
                t_prob = prob_maxs[1] if len(prob_maxs) > 1 else 0.0

                if t_rain > 0.5 or t_prob >= 40:
                    answer = (
                        f"Yes, precipitation is expected in {city_name} tomorrow ({tomorrow_date}). "
                        f"The forecast indicates a maximum rain probability of {t_prob:.0f}% with an accumulated "
                        f"precipitation volume of {t_rain:.1f} mm."
                    )
                else:
                    answer = (
                        f"No significant rain is expected in {city_name} tomorrow ({tomorrow_date}). "
                        f"Precipitation probability peaks at only {t_prob:.0f}% with less than {t_rain:.1f} mm accumulation."
                    )

                facts = [
                    f"Forecast Date: {tomorrow_date}",
                    f"Precipitation Probability: {t_prob:.0f}%",
                    f"Forecast Precipitation Sum: {t_rain:.1f} mm"
                ]
                return {
                    "query": query,
                    "answer": answer,
                    "intent": "rain_tomorrow",
                    "grounded_facts": facts,
                    "citations": ["Open-Meteo High-Resolution Ensemble Forecast (ECMWF/GFS blended)"],
                    "suggested_questions": [
                        "Which day will be the hottest this week?",
                        "What is the wind speed today?",
                        "How has rainfall changed this month?"
                    ]
                }

        # --- Intent: Hottest day this week ---
        if "hottest day" in q or "warmest day" in q or "max temp" in q or "peak heat" in q:
            dates = daily.get("time", [])
            temp_maxs = daily.get("temperature_2m_max", [])

            if dates and temp_maxs:
                clean_pairs = [(dates[i], temp_maxs[i]) for i in range(min(7, len(dates))) if temp_maxs[i] is not None]
                if clean_pairs:
                    hottest_date, max_t = max(clean_pairs, key=lambda x: x[1])
                    parsed_date = datetime.strptime(hottest_date, "%Y-%m-%d").strftime("%A, %b %d")
                    cur_temp = current.get("temperature_2m", 0.0)

                    answer = (
                        f"The hottest day expected this week in {city_name} is {parsed_date}, "
                        f"with an anticipated peak temperature of {max_t:.1f}°C. "
                        f"For comparison, current temperature is {cur_temp:.1f}°C."
                    )
                    facts = [
                        f"Peak High: {max_t:.1f}°C on {parsed_date}",
                        f"Weekly 7-Day Temp Range: {min(p[1] for p in clean_pairs):.1f}°C to {max_t:.1f}°C",
                        f"Current Ambient Temperature: {cur_temp:.1f}°C"
                    ]
                    return {
                        "query": query,
                        "answer": answer,
                        "intent": "hottest_day_week",
                        "grounded_facts": facts,
                        "citations": ["Open-Meteo 7-Day Numerical Weather Prediction Model"],
                        "suggested_questions": [
                            "Will it rain tomorrow?",
                            "Explain this month's climate report",
                            "What is the UV index today?"
                        ]
                    }

        # --- Intent: Rainfall change this month / historical baseline ---
        if "rainfall changed" in q or "rain this month" in q or "precipitation anomaly" in q:
            now = datetime.utcnow()
            analysis = await climate_engine.analyze_month(
                latitude=latitude,
                longitude=longitude,
                city_name=city_name,
                year=now.year,
                month=now.month
            )
            total_p = analysis["total_precipitation"]
            baseline_p = analysis["baseline_total_precip"]
            anomaly_pct = analysis["precip_anomaly_percent"]

            trend = "above" if anomaly_pct > 0 else "below"
            answer = (
                f"For the current month ({analysis['month_name']} {now.year}), {city_name} has recorded "
                f"{total_p:.1f} mm of total precipitation across {analysis['rainy_days']} rainy days. "
                f"This represents a {abs(anomaly_pct):.1f}% {trend} compared to the historical climatological "
                f"baseline of {baseline_p:.1f} mm."
            )
            facts = [
                f"Current Month Precipitation: {total_p:.1f} mm",
                f"Historical Baseline Precipitation: {baseline_p:.1f} mm",
                f"Precipitation Anomaly: {anomaly_pct:+.1f}%",
                f"Measurable Rain Days: {analysis['rainy_days']} days"
            ]
            return {
                "query": query,
                "answer": answer,
                "intent": "rainfall_change_monthly",
                "grounded_facts": facts,
                "citations": [analysis["calculation_method"]],
                "suggested_questions": [
                    "Is the current temperature above the historical average?",
                    "Which day will be the hottest this week?",
                    "Generate a Monthly Climate Report"
                ]
            }

        # --- Intent: Temperature vs Historical Baseline ---
        if "historical average" in q or "temperature above" in q or "anomaly" in q or "colder than normal" in q or "hotter than normal" in q:
            now = datetime.utcnow()
            analysis = await climate_engine.analyze_month(
                latitude=latitude,
                longitude=longitude,
                city_name=city_name,
                year=now.year,
                month=now.month
            )
            cur_t = current.get("temperature_2m", 0.0)
            base_t = analysis["baseline_avg_temp"]
            diff = cur_t - base_t
            trend = "above" if diff > 0 else "below"

            answer = (
                f"Current temperature in {city_name} is {cur_t:.1f}°C. "
                f"The historical {analysis['month_name']} climatological average is {base_t:.1f}°C. "
                f"Current conditions are {abs(diff):.1f}°C {trend} the long-term baseline."
            )
            facts = [
                f"Current Observed Temperature: {cur_t:.1f}°C",
                f"Historical Monthly Baseline: {base_t:.1f}°C",
                f"Observed Delta: {diff:+.1f}°C",
                f"Monthly Mean to Date: {analysis['avg_temperature']:.1f}°C"
            ]
            return {
                "query": query,
                "answer": answer,
                "intent": "temp_vs_baseline",
                "grounded_facts": facts,
                "citations": ["ECMWF ERA5 Climatological Baseline (Open-Meteo Archive)"],
                "suggested_questions": [
                    "How has rainfall changed this month?",
                    "Which day will be the hottest this week?",
                    "Will it rain tomorrow?"
                ]
            }

        # --- Intent: Explain Monthly Climate Report ---
        if "climate report" in q or "explain this month" in q or "monthly summary" in q:
            now = datetime.utcnow()
            analysis = await climate_engine.analyze_month(
                latitude=latitude,
                longitude=longitude,
                city_name=city_name,
                year=now.year,
                month=now.month
            )
            bullet_insights = " ".join(analysis["insights"])
            answer = (
                f"### Climate Analysis Brief: {city_name} — {analysis['month_name']} {now.year}\n\n"
                f"• **Thermal Performance**: Average temperature {analysis['avg_temperature']:.1f}°C "
                f"({analysis['temp_anomaly']:+.1f}°C vs baseline {analysis['baseline_avg_temp']:.1f}°C), with a peak of {analysis['max_temperature']:.1f}°C.\n"
                f"• **Hydrological State**: Total precipitation {analysis['total_precipitation']:.1f} mm "
                f"({analysis['precip_anomaly_percent']:+.1f}% anomaly vs {analysis['baseline_total_precip']:.1f} mm normal) over {analysis['rainy_days']} wet days.\n"
                f"• **Atmospheric Stability**: Mean wind speed {analysis['avg_wind_speed']:.1f} km/h with average MSL pressure of {analysis['avg_pressure']:.1f} hPa.\n\n"
                f"**Key Observation**: {bullet_insights}"
            )
            return {
                "query": query,
                "answer": answer,
                "intent": "explain_climate_report",
                "grounded_facts": [
                    f"Verified Days: {analysis['data_coverage']}",
                    f"Thermal Anomaly: {analysis['temp_anomaly']:+.1f}°C",
                    f"Rainfall Anomaly: {analysis['precip_anomaly_percent']:+.1f}%"
                ],
                "citations": ["Open-Meteo Climate Reanalysis Core", "WMO Normalization Standard"],
                "suggested_questions": [
                    "Will it rain tomorrow?",
                    "Which day will be the hottest this week?",
                    "What are the operational warnings?"
                ]
            }

        # --- Default: Comprehensive Current Conditions & Diagnostic ---
        cur_t = current.get("temperature_2m", "N/A")
        apparent_t = current.get("apparent_temperature", "N/A")
        hum = current.get("relative_humidity_2m", "N/A")
        wind = current.get("wind_speed_10m", "N/A")
        wind_gusts = current.get("wind_gusts_10m", "N/A")
        pres = current.get("pressure_msl", "N/A")
        uv = current.get("uv_index", "N/A")
        vis = current.get("visibility", 10000) / 1000.0 if current.get("visibility") else 10.0

        answer = (
            f"Current conditions in {city_name}: "
            f"Temperature is {cur_t}°C (feels like {apparent_t}°C) with {hum}% humidity. "
            f"Wind is blowing at {wind} km/h (gusts up to {wind_gusts} km/h). "
            f"Atmospheric pressure stands at {pres} hPa with {vis:.1f} km visibility."
        )
        facts = [
            f"Location: {city_name} ({latitude:.2f}°, {longitude:.2f}°)",
            f"Temperature: {cur_t}°C | Feels Like: {apparent_t}°C",
            f"Wind: {wind} km/h | Pressure: {pres} hPa | Humidity: {hum}%",
            f"Visibility: {vis:.1f} km"
        ]
        return {
            "query": query,
            "answer": answer,
            "intent": "current_conditions",
            "grounded_facts": facts,
            "citations": ["Open-Meteo Real-Time Operational Broadcast"],
            "suggested_questions": [
                "Will it rain tomorrow?",
                "Which day will be the hottest this week?",
                "How has rainfall changed this month?",
                "Is the current temperature above the historical average?"
            ]
        }

weather_assistant = WeatherAssistantService()
