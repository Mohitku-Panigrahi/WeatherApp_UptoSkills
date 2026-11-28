import React, { useState } from 'react';
import { LocationItem, WeatherOverview } from '../types/weather';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  LineChart as ChartIcon,
  Thermometer,
  CloudRain,
  Wind,
  Droplets,
  Gauge,
  Sun,
  Sparkles,
} from 'lucide-react';

interface ForecastAnalyticsPageProps {
  location: LocationItem;
  weather: WeatherOverview | null;
}

export const ForecastAnalyticsPage: React.FC<ForecastAnalyticsPageProps> = ({
  location,
  weather,
}) => {
  const [timeHorizon, setTimeHorizon] = useState<'24h' | '48h' | '7d'>('24h');
  const [selectedMetric, setSelectedMetric] = useState<
    'temperature' | 'precipitation' | 'wind' | 'humidity' | 'pressure'
  >('temperature');

  if (!weather) {
    return (
      <div className="p-6 text-center text-xs font-mono text-[#91A5BB]">
        Awaiting forecast datasets...
      </div>
    );
  }

  // Build chart dataset
  let chartData: any[] = [];
  if (timeHorizon === '24h' || timeHorizon === '48h') {
    const count = timeHorizon === '24h' ? 24 : 48;
    chartData = weather.hourly.slice(0, count).map((h) => ({
      label: h.time.includes('T') ? h.time.split('T')[1].slice(0, 5) : h.time,
      temp: Math.round(h.temperature),
      apparent_temp: Math.round(h.apparent_temperature),
      precip_prob: Math.round(h.precipitation_probability),
      precip: h.precipitation,
      wind_speed: Math.round(h.wind_speed),
      wind_gusts: Math.round(h.wind_gusts),
      humidity: Math.round(h.relative_humidity),
      pressure: Math.round(h.pressure),
      uv: h.uv_index,
    }));
  } else {
    chartData = weather.daily.slice(0, 7).map((d) => ({
      label: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }),
      temp_max: Math.round(d.temp_max),
      temp_min: Math.round(d.temp_min),
      precip_sum: d.precip_sum,
      precip_prob: Math.round(d.precip_probability_max),
      wind_max: Math.round(d.wind_speed_max),
      uv_max: Math.round(d.uv_index_max),
    }));
  }

  // Dynamic data-grounded forecast summary
  const generateSummary = () => {
    const hourly = weather.hourly.slice(0, 24);
    const maxRainProb = Math.max(...hourly.map((h) => h.precipitation_probability));
    const maxRainSum = hourly.reduce((acc, h) => acc + h.precipitation, 0);
    const maxTemp = Math.max(...hourly.map((h) => h.temperature));
    const minTemp = Math.min(...hourly.map((h) => h.temperature));

    const rainText =
      maxRainProb >= 40
        ? `Precipitation probability peaks at ${maxRainProb}% with approximately ${maxRainSum.toFixed(1)} mm accumulated volume.`
        : `Dry conditions dominate the 24-hour window with rain probability suppressed below ${maxRainProb}%.`;

    return `Station ${location.name} will experience temperatures oscillating between ${minTemp.toFixed(1)}°C and ${maxTemp.toFixed(1)}°C. ${rainText}`;
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1800px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#18324B] gap-3">
        <div>
          <h2 className="text-xl font-black text-[#EDF5FF] flex items-center gap-2">
            <ChartIcon className="text-[#20D9E8]" size={22} />
            Numerical Forecast Analytics & Predictive Horizons
          </h2>
          <p className="text-xs text-[#91A5BB]">
            High-precision numerical time series for thermal, barometric, and hydrological parameters
          </p>
        </div>

        {/* Time Horizon Pills */}
        <div className="flex items-center space-x-1.5 bg-[#0B192B] p-1 rounded-lg border border-[#18324B] text-xs font-mono">
          {(['24h', '48h', '7d'] as const).map((h) => (
            <button
              key={h}
              onClick={() => setTimeHorizon(h)}
              className={`px-3 py-1 rounded transition-colors ${
                timeHorizon === h
                  ? 'bg-[#20D9E8]/20 text-[#20D9E8] border border-[#20D9E8]/40'
                  : 'text-[#91A5BB] hover:text-[#EDF5FF]'
              }`}
            >
              {h === '24h' ? '24 Hours' : h === '48h' ? '48 Hours' : '7 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Grounded Analytical Summary */}
      <div className="meteo-panel-highlight rounded-xl p-4 flex items-start space-x-3 border border-[#20D9E8]/30">
        <Sparkles size={18} className="text-[#20D9E8] mt-0.5 flex-shrink-0" />
        <div>
          <div className="text-[11px] font-mono text-[#20D9E8] uppercase tracking-wider font-bold">
            DATA-GROUNDED PREDICTIVE SUMMARY
          </div>
          <p className="text-xs text-[#EDF5FF] mt-1 leading-relaxed">{generateSummary()}</p>
        </div>
      </div>

      {/* Metric Selector Tabs */}
      <div className="flex space-x-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { key: 'temperature', label: 'Temperature & Heat Index', icon: <Thermometer size={14} />, color: '#20D9E8' },
          { key: 'precipitation', label: 'Precipitation & Rain Prob', icon: <CloudRain size={14} />, color: '#299CFF' },
          { key: 'wind', label: 'Wind Velocity & Gusts', icon: <Wind size={14} />, color: '#9A65F5' },
          { key: 'humidity', label: 'Relative Humidity', icon: <Droplets size={14} />, color: '#35D39A' },
          { key: 'pressure', label: 'Atmospheric Pressure', icon: <Gauge size={14} />, color: '#F5B942' },
        ].map((m) => (
          <button
            key={m.key}
            onClick={() => setSelectedMetric(m.key as any)}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-all whitespace-nowrap ${
              selectedMetric === m.key
                ? 'bg-[#0B192B] border-[#20D9E8] text-[#EDF5FF] shadow-[0_0_12px_rgba(32,217,232,0.15)]'
                : 'bg-[#081426] border-[#18324B] text-[#91A5BB] hover:text-[#EDF5FF]'
            }`}
          >
            <span style={{ color: m.color }}>{m.icon}</span>
            <span>{m.label}</span>
          </button>
        ))}
      </div>

      {/* Primary Analytics Chart Card */}
      <div className="meteo-panel rounded-xl p-6 border border-[#18324B]">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-mono text-[#91A5BB] uppercase">
            {location.name} // {selectedMetric.toUpperCase()} FORECAST
          </span>
          <span className="text-[10px] font-mono text-[#20D9E8]">ECMWF IFS / GFS Model Consensus</span>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {selectedMetric === 'temperature' ? (
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20D9E8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#20D9E8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#18324B" strokeDasharray="3 3" opacity={0.5} />
                <XAxis dataKey="label" stroke="#57708C" fontSize={11} />
                <YAxis stroke="#57708C" fontSize={11} domain={['auto', 'auto']} unit="°C" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B192B',
                    borderColor: '#18324B',
                    borderRadius: '8px',
                    color: '#EDF5FF',
                  }}
                />
                <Legend />
                {timeHorizon === '7d' ? (
                  <>
                    <Area type="monotone" dataKey="temp_max" stroke="#F5B942" fill="none" name="Max Temp (°C)" />
                    <Area type="monotone" dataKey="temp_min" stroke="#20D9E8" fill="none" name="Min Temp (°C)" />
                  </>
                ) : (
                  <>
                    <Area type="monotone" dataKey="temp" stroke="#20D9E8" strokeWidth={2} fill="url(#tempGrad)" name="Temperature (°C)" />
                    <Line type="monotone" dataKey="apparent_temp" stroke="#9A65F5" strokeDasharray="4 4" name="Feels Like (°C)" />
                  </>
                )}
              </AreaChart>
            ) : selectedMetric === 'precipitation' ? (
              <BarChart data={chartData}>
                <CartesianGrid stroke="#18324B" strokeDasharray="3 3" opacity={0.5} />
                <XAxis dataKey="label" stroke="#57708C" fontSize={11} />
                <YAxis yAxisId="left" stroke="#299CFF" fontSize={11} unit=" mm" />
                <YAxis yAxisId="right" orientation="right" stroke="#F5B942" fontSize={11} unit="%" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B192B',
                    borderColor: '#18324B',
                    borderRadius: '8px',
                    color: '#EDF5FF',
                  }}
                />
                <Legend />
                <Bar yAxisId="left" dataKey={timeHorizon === '7d' ? 'precip_sum' : 'precip'} fill="#299CFF" name="Precipitation (mm)" radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="precip_prob" stroke="#F5B942" strokeWidth={2} name="Rain Probability (%)" />
              </BarChart>
            ) : selectedMetric === 'wind' ? (
              <AreaChart data={chartData}>
                <CartesianGrid stroke="#18324B" strokeDasharray="3 3" opacity={0.5} />
                <XAxis dataKey="label" stroke="#57708C" fontSize={11} />
                <YAxis stroke="#9A65F5" fontSize={11} unit=" km/h" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B192B',
                    borderColor: '#18324B',
                    borderRadius: '8px',
                    color: '#EDF5FF',
                  }}
                />
                <Legend />
                <Area type="monotone" dataKey={timeHorizon === '7d' ? 'wind_max' : 'wind_speed'} stroke="#9A65F5" fill="#9A65F5" fillOpacity={0.2} name="Wind Speed (km/h)" />
                {timeHorizon !== '7d' && (
                  <Line type="monotone" dataKey="wind_gusts" stroke="#F06565" strokeDasharray="3 3" name="Peak Gusts (km/h)" />
                )}
              </AreaChart>
            ) : selectedMetric === 'humidity' ? (
              <LineChart data={chartData}>
                <CartesianGrid stroke="#18324B" strokeDasharray="3 3" opacity={0.5} />
                <XAxis dataKey="label" stroke="#57708C" fontSize={11} />
                <YAxis stroke="#35D39A" fontSize={11} unit="%" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B192B',
                    borderColor: '#18324B',
                    borderRadius: '8px',
                    color: '#EDF5FF',
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="humidity" stroke="#35D39A" strokeWidth={2} name="Relative Humidity (%)" />
              </LineChart>
            ) : (
              <AreaChart data={chartData}>
                <CartesianGrid stroke="#18324B" strokeDasharray="3 3" opacity={0.5} />
                <XAxis dataKey="label" stroke="#57708C" fontSize={11} />
                <YAxis stroke="#F5B942" fontSize={11} domain={['auto', 'auto']} unit=" hPa" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B192B',
                    borderColor: '#18324B',
                    borderRadius: '8px',
                    color: '#EDF5FF',
                  }}
                />
                <Legend />
                <Area type="monotone" dataKey="pressure" stroke="#F5B942" fill="#F5B942" fillOpacity={0.2} name="Pressure MSL (hPa)" />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
