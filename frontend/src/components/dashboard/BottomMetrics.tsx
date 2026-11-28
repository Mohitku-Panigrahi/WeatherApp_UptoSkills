import React from 'react';
import { CurrentWeather } from '../../types/weather';
import { Wind, Droplets, Gauge, Compass, Eye, SunMedium } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

interface BottomMetricsProps {
  current: CurrentWeather;
  hourlyTrends?: { time: string; pressure: number; temperature: number; wind_speed: number }[];
}

export const BottomMetrics: React.FC<BottomMetricsProps> = ({ current, hourlyTrends = [] }) => {
  // Format chart time
  const chartData = hourlyTrends.slice(0, 16).map((h) => ({
    time: h.time.includes('T') ? h.time.split('T')[1].slice(0, 5) : h.time,
    pressure: Math.round(h.pressure),
    temperature: Math.round(h.temperature),
    wind: Math.round(h.wind_speed),
  }));

  return (
    <div className="space-y-4">
      {/* 6 Circular Gauge Dials Grid (Exact Match to Reference Image) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {/* 1. Wind Dial */}
        <div className="meteo-panel rounded-xl p-3 flex flex-col items-center justify-between border border-[#18324B] relative overflow-hidden group">
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#91A5BB] uppercase">
            <span>WIND</span>
            <span className="text-[#20D9E8]">10M AGL</span>
          </div>

          <div className="relative my-2 w-20 h-20 rounded-full border-2 border-[#18324B] flex flex-col items-center justify-center bg-[#081426]/70 shadow-inner">
            {/* Direction needle */}
            <div
              className="absolute w-full h-full rounded-full transition-transform duration-700 pointer-events-none"
              style={{ transform: `rotate(${current.wind_direction}deg)` }}
            >
              <div className="w-1.5 h-3 bg-[#20D9E8] rounded-full mx-auto -mt-1 shadow-[0_0_8px_#20D9E8]" />
            </div>

            <span className="text-xl font-black text-[#EDF5FF] font-mono tracking-tight">
              {Math.round(current.wind_speed)}
            </span>
            <span className="text-[9px] text-[#57708C] font-mono -mt-1">km/h</span>
          </div>

          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#91A5BB] pt-1 border-t border-[#18324B]/50">
            <span>SW {Math.round(current.wind_direction)}°</span>
            <span className="text-[#57708C]">Gusts {Math.round(current.wind_gusts)}</span>
          </div>
        </div>

        {/* 2. Rainfall Dial */}
        <div className="meteo-panel rounded-xl p-3 flex flex-col items-center justify-between border border-[#18324B] relative overflow-hidden group">
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#91A5BB] uppercase">
            <span>RAINFALL</span>
            <span className="text-[#299CFF]">RATE</span>
          </div>

          <div className="relative my-2 w-20 h-20 rounded-full border-2 border-[#18324B] flex flex-col items-center justify-center bg-[#081426]/70 shadow-inner">
            <span className="text-xl font-black text-[#EDF5FF] font-mono tracking-tight">
              {current.precipitation.toFixed(1)}
            </span>
            <span className="text-[9px] text-[#57708C] font-mono -mt-1">mm/h</span>
          </div>

          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#91A5BB] pt-1 border-t border-[#18324B]/50">
            <span>24h Total</span>
            <span className="text-[#20D9E8]">{(current.precipitation * 3).toFixed(1)} mm</span>
          </div>
        </div>

        {/* 3. Barometric Pressure Dial */}
        <div className="meteo-panel rounded-xl p-3 flex flex-col items-center justify-between border border-[#18324B] relative overflow-hidden group">
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#91A5BB] uppercase">
            <span>PRESSURE</span>
            <span className="text-[#9A65F5]">MSL</span>
          </div>

          <div className="relative my-2 w-20 h-20 rounded-full border-2 border-[#18324B] flex flex-col items-center justify-center bg-[#081426]/70 shadow-inner">
            <span className="text-lg font-black text-[#EDF5FF] font-mono tracking-tight">
              {Math.round(current.pressure)}
            </span>
            <span className="text-[9px] text-[#57708C] font-mono -mt-1">hPa</span>
          </div>

          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#91A5BB] pt-1 border-t border-[#18324B]/50">
            <span>Barometer</span>
            <span className="text-[#35D39A]">Steady</span>
          </div>
        </div>

        {/* 4. Humidity Dial */}
        <div className="meteo-panel rounded-xl p-3 flex flex-col items-center justify-between border border-[#18324B] relative overflow-hidden group">
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#91A5BB] uppercase">
            <span>HUMIDITY</span>
            <span className="text-[#20D9E8]">REL</span>
          </div>

          <div className="relative my-2 w-20 h-20 rounded-full border-2 border-[#18324B] flex flex-col items-center justify-center bg-[#081426]/70 shadow-inner">
            <span className="text-xl font-black text-[#EDF5FF] font-mono tracking-tight">
              {Math.round(current.relative_humidity)}%
            </span>
            <span className="text-[9px] text-[#57708C] font-mono -mt-1">RH</span>
          </div>

          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#91A5BB] pt-1 border-t border-[#18324B]/50">
            <span>Dew Point</span>
            <span className="text-[#EDF5FF]">{current.dew_point ?? 18}°C</span>
          </div>
        </div>

        {/* 5. UV Index Dial */}
        <div className="meteo-panel rounded-xl p-3 flex flex-col items-center justify-between border border-[#18324B] relative overflow-hidden group">
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#91A5BB] uppercase">
            <span>UV INDEX</span>
            <span className="text-[#F5B942]">SOLAR</span>
          </div>

          <div className="relative my-2 w-20 h-20 rounded-full border-2 border-[#18324B] flex flex-col items-center justify-center bg-[#081426]/70 shadow-inner">
            <span className="text-2xl font-black text-[#EDF5FF] font-mono tracking-tight">
              {Math.round(current.uv_index)}
            </span>
            <span className="text-[9px] text-[#F5B942] font-mono -mt-1 font-bold">
              {current.uv_index <= 2 ? 'Low' : current.uv_index <= 5 ? 'Moderate' : current.uv_index <= 7 ? 'High' : 'Extreme'}
            </span>
          </div>

          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#91A5BB] pt-1 border-t border-[#18324B]/50">
            <span>Solar Risk</span>
            <span className="text-[#57708C]">UV 5 Safe</span>
          </div>
        </div>

        {/* 6. Visibility Dial */}
        <div className="meteo-panel rounded-xl p-3 flex flex-col items-center justify-between border border-[#18324B] relative overflow-hidden group">
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#91A5BB] uppercase">
            <span>VISIBILITY</span>
            <span className="text-[#35D39A]">OPTIC</span>
          </div>

          <div className="relative my-2 w-20 h-20 rounded-full border-2 border-[#18324B] flex flex-col items-center justify-center bg-[#081426]/70 shadow-inner">
            <span className="text-xl font-black text-[#EDF5FF] font-mono tracking-tight">
              {current.visibility}
            </span>
            <span className="text-[9px] text-[#57708C] font-mono -mt-1">km</span>
          </div>

          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#91A5BB] pt-1 border-t border-[#18324B]/50">
            <span>Rating</span>
            <span className="text-[#35D39A]">Excellent</span>
          </div>
        </div>
      </div>

      {/* Barometric Trend Area Sparkline (Matching Reference Image Bottom Right) */}
      {chartData.length > 0 && (
        <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
          <div className="flex items-center justify-between text-[11px] font-mono text-[#91A5BB] uppercase tracking-wider mb-2">
            <span>PRESSURE & BAROMETRIC TREND (hPa)</span>
            <span className="text-[#20D9E8]">SYNOPTIC HORIZON</span>
          </div>
          <div className="h-28 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="pressureGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20D9E8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#20D9E8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#57708C" fontSize={10} tickLine={false} />
                <YAxis domain={['auto', 'auto']} stroke="#57708C" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B192B',
                    borderColor: '#18324B',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#EDF5FF',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="pressure"
                  stroke="#20D9E8"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#pressureGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
