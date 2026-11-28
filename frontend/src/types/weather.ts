export interface LocationItem {
  id?: number;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  elevation?: number;
  population?: number;
  is_default?: boolean;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  apparent_temperature: number;
  relative_humidity: number;
  dew_point?: number;
  pressure: number;
  surface_pressure?: number;
  wind_speed: number;
  wind_direction: number;
  wind_gusts: number;
  precipitation: number;
  weather_code: number;
  weather_description: string;
  cloud_cover: number;
  visibility: number;
  uv_index: number;
  is_day: number;
  aqi?: number;
  aqi_status?: string;
  pm2_5?: number;
  pm10?: number;
}

export interface HourlyForecastItem {
  time: string;
  temperature: number;
  apparent_temperature: number;
  relative_humidity: number;
  precipitation_probability: number;
  precipitation: number;
  weather_code: number;
  weather_description: string;
  wind_speed: number;
  wind_direction: number;
  wind_gusts: number;
  pressure: number;
  uv_index: number;
  visibility: number;
  cloud_cover: number;
}

export interface DailyForecastItem {
  date: string;
  weather_code: number;
  weather_description: string;
  temp_max: number;
  temp_min: number;
  apparent_temp_max: number;
  apparent_temp_min: number;
  sunrise: string;
  sunset: string;
  uv_index_max: number;
  precip_sum: number;
  precip_probability_max: number;
  wind_speed_max: number;
  wind_direction_dominant: number;
}

export interface AirQuality {
  us_aqi: number;
  pm2_5: number;
  pm10: number;
  ozone?: number;
  nitrogen_dioxide?: number;
  carbon_monoxide?: number;
  sulphur_dioxide?: number;
  status: string;
  recommendation: string;
}

export interface WeatherOverview {
  location: LocationItem;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  air_quality?: AirQuality;
  active_alerts: WeatherAlert[];
  data_source: string;
  last_updated: string;
}

export interface WeatherAlert {
  id?: number;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'danger';
  location_name: string;
  latitude: number;
  longitude: number;
  metric?: string;
  value?: number;
  threshold?: number;
  is_read?: boolean;
  is_official?: boolean;
  created_at: string;
}

export interface MonthlyClimate {
  city_name: string;
  latitude: number;
  longitude: number;
  year: number;
  month: number;
  month_name: string;
  avg_temperature: number;
  max_temperature: number;
  min_temperature: number;
  total_precipitation: number;
  rainy_days: number;
  max_daily_rainfall: number;
  avg_humidity: number;
  avg_wind_speed: number;
  avg_pressure: number;
  baseline_avg_temp: number;
  baseline_total_precip: number;
  temp_anomaly: number;
  precip_anomaly_percent: number;
  data_coverage: string;
  calculation_method: string;
  insights: string[];
  daily_observations: {
    date: string;
    temp_mean?: number;
    temp_max?: number;
    temp_min?: number;
    precipitation?: number;
    wind_max?: number;
    weather_code?: number;
  }[];
}

export interface ClimateFingerprint {
  city: string;
  country?: string;
  latitude: number;
  longitude: number;
  annual_avg_temp: number;
  annual_total_precip: number;
  seasonal_temp_variation: number;
  avg_humidity: number;
  avg_wind_speed: number;
  hottest_period: string;
  coldest_period: string;
  wettest_period: string;
  driest_period: string;
  radar_scores: {
    thermal_intensity: number;
    precipitation: number;
    seasonality: number;
    windiness: number;
    humidity: number;
    stability: number;
  };
  monthly_profiles: {
    month: number;
    month_name: string;
    avg_temp: number;
    total_precip: number;
    avg_wind: number;
    humidity: number;
  }[];
}

export interface WeatherLayer {
  id: string;
  name: string;
  category: string;
  unit: string;
  default_opacity: number;
  is_active: boolean;
  legend: { label: string; color: string }[];
  attribution: string;
  last_updated: string;
}

export interface GeneratedReportItem {
  id: number;
  title: string;
  report_type: string;
  city_name: string;
  start_date: string;
  end_date: string;
  export_format: string;
  filename: string;
  download_url: string;
  file_size_bytes: number;
  created_at: string;
}

export interface AssistantResponse {
  query: string;
  answer: string;
  intent: string;
  grounded_facts: string[];
  citations: string[];
  suggested_questions: string[];
}
