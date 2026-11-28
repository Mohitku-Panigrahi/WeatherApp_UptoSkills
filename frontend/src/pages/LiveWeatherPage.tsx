import React from 'react';
import { LocationItem, WeatherOverview } from '../types/weather';
import { WeatherIcon } from '../components/common/WeatherIcon';
import {
  CloudSun,
  Sunrise,
  Sunset,
  Wind,
  Droplets,
  Gauge,
  Eye,
  Sun,
  Activity,
  Layers,
  Compass,
} from 'lucide-react';

interface LiveWeatherPageProps {
  location: LocationItem;
  weather: WeatherOverview | null;
}

export const LiveWeatherPage: React.FC<LiveWeatherPageProps> = ({ location, weather }) => {
  if (!weather) {
    return (
      <div className="p-6 text-center text-xs font-mono text-[#91A5BB]">
        Awaiting live station telemetry...
      </div>
    );
  }

  const c = weather.current;
  const d = weather.daily[0] || {};
  const aq = weather.air_quality;

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1800px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#18324B] gap-3">
        <div>
          <h2 className="text-xl font-black text-[#EDF5FF] flex items-center gap-2">
            <CloudSun className="text-[#20D9E8]" size={24} />
            Live Synoptic Station Telemetry & Atmospheric Sounding
          </h2>
          <p className="text-xs text-[#91A5BB]">
            Real-time direct measurements, boundary layer aerodynamics, and EPA environmental metrics
          </p>
        </div>

        <div className="text-xs font-mono text-[#35D39A] bg-[#0B192B] border border-[#18324B] px-3.5 py-1.5 rounded-lg flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-[#35D39A] animate-ping" />
          <span>STATION ONLINE // {location.name.toUpperCase()}</span>
        </div>
      </div>

      {/* Main Real-Time KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Ambient Thermal State */}
        <div className="meteo-panel rounded-2xl p-6 border border-[#18324B] flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-[#20D9E8] uppercase tracking-wider">
              THERMAL STATE // 2M SURFACE
            </span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-5xl font-black text-[#EDF5FF]">{Math.round(c.temperature)}°C</span>
              <WeatherIcon code={c.weather_code} size={42} />
            </div>
            <div className="text-sm font-semibold text-[#EDF5FF] mt-1">{c.weather_description}</div>
            <div className="text-xs text-[#91A5BB]">Apparent Temperature: {Math.round(c.apparent_temperature)}°C</div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-4 mt-4 border-t border-[#18324B]/70 text-xs font-mono">
            <div>
              <span className="text-[#57708C] text-[10px]">T_MAX TODAY:</span>
              <div className="text-[#EDF5FF] font-bold">{d.temp_max ? Math.round(d.temp_max) : 24}°C</div>
            </div>
            <div>
              <span className="text-[#57708C] text-[10px]">T_MIN TODAY:</span>
              <div className="text-[#EDF5FF] font-bold">{d.temp_min ? Math.round(d.temp_min) : 16}°C</div>
            </div>
          </div>
        </div>

        {/* Card 2: Aerodynamics & Kinematics */}
        <div className="meteo-panel rounded-2xl p-6 border border-[#18324B] flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-[#299CFF] uppercase tracking-wider">
              AERODYNAMICS // 10M VECTOR
            </span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-5xl font-black text-[#EDF5FF] font-mono">{Math.round(c.wind_speed)}</span>
              <span className="text-xl font-mono text-[#299CFF]">km/h</span>
            </div>
            <div className="text-sm font-semibold text-[#EDF5FF] mt-1">
              Heading {Math.round(c.wind_direction)}° Azimuth
            </div>
            <div className="text-xs text-[#91A5BB]">Gust Resistance: {Math.round(c.wind_gusts)} km/h</div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-4 mt-4 border-t border-[#18324B]/70 text-xs font-mono">
            <div>
              <span className="text-[#57708C] text-[10px]">MSL PRESSURE:</span>
              <div className="text-[#EDF5FF] font-bold">{Math.round(c.pressure)} hPa</div>
            </div>
            <div>
              <span className="text-[#57708C] text-[10px]">SURFACE P:</span>
              <div className="text-[#EDF5FF] font-bold">{Math.round(c.surface_pressure || c.pressure)} hPa</div>
            </div>
          </div>
        </div>

        {/* Card 3: Solar Radiation & Astronomy */}
        <div className="meteo-panel rounded-2xl p-6 border border-[#18324B] flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-[#F5B942] uppercase tracking-wider">
              SOLAR & OPTICAL HORIZON
            </span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-5xl font-black text-[#F5B942] font-mono">{Math.round(c.uv_index)}</span>
              <span className="text-xs font-mono text-[#F5B942] uppercase font-bold">UV INDEX</span>
            </div>
            <div className="text-sm font-semibold text-[#EDF5FF] mt-1">
              Optical Visibility: {c.visibility} km
            </div>
            <div className="text-xs text-[#91A5BB]">Cloud Obscuration: {Math.round(c.cloud_cover)}%</div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-4 mt-4 border-t border-[#18324B]/70 text-xs font-mono">
            <div className="flex items-center space-x-1.5">
              <Sunrise size={14} className="text-[#F5B942]" />
              <span className="text-[#EDF5FF]">{d.sunrise?.slice(11, 16) || '06:12'} UTC</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Sunset size={14} className="text-[#F06565]" />
              <span className="text-[#EDF5FF]">{d.sunset?.slice(11, 16) || '18:45'} UTC</span>
            </div>
          </div>
        </div>
      </div>

      {/* Air Quality Pollutant Breakdown */}
      {aq && (
        <div className="meteo-panel rounded-xl p-6 border border-[#18324B]">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono text-[#35D39A] uppercase font-bold">
              COPERNICUS (CAMS) AIR QUALITY SPECTRUM
            </span>
            <span className="text-[10px] font-mono text-[#EDF5FF] bg-[#35D39A]/20 px-2.5 py-1 rounded border border-[#35D39A]/40">
              STATUS: {aq.status.toUpperCase()} (US AQI: {aq.us_aqi})
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            {[
              { label: 'PM2.5 Fine Particles', val: `${aq.pm2_5} µg/m³`, max: 50 },
              { label: 'PM10 Coarse Dust', val: `${aq.pm10} µg/m³`, max: 100 },
              { label: 'Ozone (O3)', val: aq.ozone ? `${aq.ozone} µg/m³` : 'N/A', max: 180 },
              { label: 'Nitrogen Dioxide (NO2)', val: aq.nitrogen_dioxide ? `${aq.nitrogen_dioxide} µg/m³` : 'N/A', max: 200 },
              { label: 'Carbon Monoxide (CO)', val: aq.carbon_monoxide ? `${aq.carbon_monoxide} µg/m³` : 'N/A', max: 1000 },
              { label: 'Sulphur Dioxide (SO2)', val: aq.sulphur_dioxide ? `${aq.sulphur_dioxide} µg/m³` : 'N/A', max: 350 },
            ].map((p, idx) => (
              <div key={idx} className="bg-[#081426] p-3 rounded-lg border border-[#18324B]">
                <div className="text-[10px] font-mono text-[#57708C] truncate">{p.label}</div>
                <div className="text-base font-bold text-[#EDF5FF] font-mono mt-1">{p.val}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
