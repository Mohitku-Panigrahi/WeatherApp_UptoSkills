import React, { useState } from 'react';
import {
  CurrentWeather,
  HourlyForecastItem,
  DailyForecastItem,
  AirQuality,
  WeatherAlert,
} from '../../types/weather';
import { WeatherIcon } from '../common/WeatherIcon';
import {
  Wind,
  Droplets,
  Gauge,
  Eye,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Activity,
  Calendar,
} from 'lucide-react';

interface RightForecastPanelProps {
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  airQuality?: AirQuality;
  alerts: WeatherAlert[];
}

export const RightForecastPanel: React.FC<RightForecastPanelProps> = ({
  current,
  hourly,
  daily,
  airQuality,
  alerts,
}) => {
  const [alertsExpanded, setAlertsExpanded] = useState(true);

  // Helper to format day name
  const formatDay = (dateStr: string, idx: number) => {
    if (idx === 0) return 'Today';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'short' });
  };

  // Helper to format hour string
  const formatHour = (timeStr: string) => {
    if (timeStr.includes('T')) {
      return timeStr.split('T')[1].slice(0, 5);
    }
    return timeStr;
  };

  return (
    <div className="w-full lg:w-80 xl:w-96 flex flex-col space-y-4">
      {/* 1. CURRENT CONDITIONS CARD (Matching Reference Image) */}
      <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
        <div className="flex items-center justify-between text-[11px] font-mono text-[#91A5BB] uppercase tracking-wider mb-2">
          <span>CURRENT CONDITIONS</span>
          <span className="text-[#20D9E8] font-bold">STATION OBS</span>
        </div>

        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline space-x-1">
            <span className="text-5xl font-black text-[#EDF5FF] tracking-tight">
              {Math.round(current.temperature)}
            </span>
            <span className="text-2xl font-light text-[#20D9E8]">°C</span>
          </div>
          <WeatherIcon code={current.weather_code} size={36} />
        </div>

        <div className="mt-1 flex items-center justify-between">
          <span className="text-xs font-semibold text-[#EDF5FF]">
            {current.weather_description}
          </span>
          <span className="text-[11px] text-[#91A5BB]">
            Feels like <span className="text-[#EDF5FF] font-medium">{Math.round(current.apparent_temperature)}°</span>
          </span>
        </div>

        {/* 4-Stat Micro Grid */}
        <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-[#18324B]/70 text-[11px]">
          <div className="flex items-center justify-between bg-[#081426]/60 p-2 rounded-lg border border-[#18324B]/50">
            <span className="text-[#91A5BB] flex items-center gap-1">
              <Droplets size={12} className="text-[#20D9E8]" /> Humidity
            </span>
            <span className="text-[#EDF5FF] font-mono font-medium">{Math.round(current.relative_humidity)}%</span>
          </div>

          <div className="flex items-center justify-between bg-[#081426]/60 p-2 rounded-lg border border-[#18324B]/50">
            <span className="text-[#91A5BB] flex items-center gap-1">
              <Wind size={12} className="text-[#299CFF]" /> Wind
            </span>
            <span className="text-[#EDF5FF] font-mono font-medium">{Math.round(current.wind_speed)} km/h</span>
          </div>

          <div className="flex items-center justify-between bg-[#081426]/60 p-2 rounded-lg border border-[#18324B]/50">
            <span className="text-[#91A5BB] flex items-center gap-1">
              <Gauge size={12} className="text-[#9A65F5]" /> Pressure
            </span>
            <span className="text-[#EDF5FF] font-mono font-medium">{Math.round(current.pressure)} hPa</span>
          </div>

          <div className="flex items-center justify-between bg-[#081426]/60 p-2 rounded-lg border border-[#18324B]/50">
            <span className="text-[#91A5BB] flex items-center gap-1">
              <Eye size={12} className="text-[#35D39A]" /> Visibility
            </span>
            <span className="text-[#EDF5FF] font-mono font-medium">{current.visibility} km</span>
          </div>
        </div>
      </div>

      {/* 2. HOURLY FORECAST HORIZONTAL TICKER */}
      <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
        <div className="flex items-center justify-between text-[11px] font-mono text-[#91A5BB] uppercase tracking-wider mb-2.5">
          <span>HOURLY FORECAST</span>
          <span className="text-[#57708C] text-[10px]">NEXT 24 HOURS</span>
        </div>

        <div className="flex space-x-2.5 overflow-x-auto pb-2 scrollbar-thin">
          {hourly.slice(0, 8).map((item, idx) => (
            <div
              key={item.time}
              className={`flex flex-col items-center justify-between p-2 rounded-lg min-w-[56px] border ${
                idx === 0
                  ? 'bg-[#20D9E8]/10 border-[#20D9E8]/40'
                  : 'bg-[#081426]/60 border-[#18324B]/50'
              }`}
            >
              <span className="text-[10px] font-mono text-[#91A5BB]">
                {idx === 0 ? 'Now' : formatHour(item.time)}
              </span>
              <div className="my-1.5">
                <WeatherIcon code={item.weather_code} size={16} />
              </div>
              <span className="text-xs font-bold text-[#EDF5FF]">
                {Math.round(item.temperature)}°
              </span>
              {item.precipitation_probability > 0 ? (
                <span className="text-[9px] text-[#20D9E8] mt-1 font-mono">
                  {Math.round(item.precipitation_probability)}%
                </span>
              ) : (
                <span className="text-[9px] text-[#57708C] mt-1 font-mono">0%</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 3. 10-DAY EXTENDED FORECAST */}
      <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
        <div className="flex items-center justify-between text-[11px] font-mono text-[#91A5BB] uppercase tracking-wider mb-3">
          <span className="flex items-center gap-1.5">
            <Calendar size={13} className="text-[#20D9E8]" />
            10-DAY FORECAST
          </span>
          <span className="text-[#57708C] text-[10px]">TEMP ENVELOPE</span>
        </div>

        <div className="space-y-2.5">
          {daily.slice(0, 7).map((d, idx) => (
            <div key={d.date} className="flex items-center justify-between text-xs py-0.5">
              <span className="w-12 text-[#91A5BB] font-medium">{formatDay(d.date, idx)}</span>
              <div className="w-6 flex justify-center">
                <WeatherIcon code={d.weather_code} size={15} />
              </div>

              {/* Temperature Min - Max Gradient Bar */}
              <div className="flex-1 mx-3 flex items-center space-x-2">
                <span className="text-[11px] font-mono text-[#57708C] w-7 text-right">
                  {Math.round(d.temp_min)}°
                </span>
                <div className="flex-1 h-1.5 bg-[#081426] rounded-full overflow-hidden relative">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#20D9E8] via-[#F5B942] to-[#F06565]"
                    style={{
                      marginLeft: `${Math.max(0, Math.min(60, (d.temp_min + 10) * 1.5))}%`,
                      width: `${Math.max(20, Math.min(80, (d.temp_max - d.temp_min) * 5))}%`,
                    }}
                  />
                </div>
                <span className="text-[11px] font-mono text-[#EDF5FF] font-semibold w-7 text-left">
                  {Math.round(d.temp_max)}°
                </span>
              </div>

              {d.precip_probability_max > 0 ? (
                <span className="text-[10px] font-mono text-[#20D9E8] w-8 text-right">
                  {Math.round(d.precip_probability_max)}%
                </span>
              ) : (
                <span className="text-[10px] font-mono text-[#57708C] w-8 text-right">-</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 4. AIR QUALITY INDEX */}
      <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
        <div className="flex items-center justify-between text-[11px] font-mono text-[#91A5BB] uppercase tracking-wider mb-2">
          <span>AIR QUALITY INDEX</span>
          <span className="text-[#35D39A] font-bold">EPA US AQI</span>
        </div>

        <div className="flex items-baseline space-x-3">
          <span className="text-3xl font-black text-[#35D39A] font-mono">
            {airQuality?.us_aqi || 42}
          </span>
          <div>
            <span className="text-xs font-bold text-[#EDF5FF]">
              {airQuality?.status || 'Good'}
            </span>
            <div className="text-[10px] text-[#91A5BB]">
              PM2.5: <span className="text-[#EDF5FF] font-mono">{airQuality?.pm2_5 || 12} µg/m³</span>
            </div>
          </div>
        </div>

        {/* Small atmospheric sparkline / gauge bar */}
        <div className="mt-3 w-full h-1.5 bg-[#081426] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#35D39A] via-[#F5B942] to-[#F06565]"
            style={{ width: `${Math.min(100, ((airQuality?.us_aqi || 42) / 300) * 100)}%` }}
          />
        </div>
        <p className="mt-2 text-[10px] text-[#57708C] leading-snug">
          {airQuality?.recommendation || 'Air quality is satisfactory and poses little or no risk to operations.'}
        </p>
      </div>

      {/* 5. OPERATIONAL WARNINGS & STORM ALERTS */}
      <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
        <button
          onClick={() => setAlertsExpanded(!alertsExpanded)}
          className="w-full flex items-center justify-between text-[11px] font-mono text-[#91A5BB] uppercase tracking-wider"
        >
          <span className="flex items-center gap-1.5 text-[#F5B942]">
            <AlertTriangle size={14} />
            STATION ALERTS ({alerts.length})
          </span>
          {alertsExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>

        {alertsExpanded && (
          <div className="mt-3 space-y-2">
            {alerts.length > 0 ? (
              alerts.map((alert, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded-lg border text-xs ${
                    alert.severity === 'danger'
                      ? 'bg-[#F06565]/10 border-[#F06565]/40 text-[#EDF5FF]'
                      : 'bg-[#F5B942]/10 border-[#F5B942]/40 text-[#EDF5FF]'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-[11px] mb-1">
                    <span className={alert.severity === 'danger' ? 'text-[#F06565]' : 'text-[#F5B942]'}>
                      {alert.title}
                    </span>
                    <span className="text-[9px] font-mono text-[#91A5BB] uppercase">{alert.severity}</span>
                  </div>
                  <p className="text-[10px] text-[#91A5BB] leading-snug">{alert.message}</p>
                </div>
              ))
            ) : (
              <div className="text-[11px] text-[#57708C] py-1 text-center">
                All sensor parameters within nominal threshold bounds.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
