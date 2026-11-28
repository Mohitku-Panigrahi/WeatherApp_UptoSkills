import React, { useState, useEffect } from 'react';
import { LocationItem, MonthlyClimate } from '../types/weather';
import { fetchMonthlyClimate } from '../services/api';
import {
  ResponsiveContainer,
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
  BrainCircuit,
  TrendingUp,
  TrendingDown,
  Sparkles,
} from 'lucide-react';

interface ClimateIntelligencePageProps {
  location: LocationItem;
}

export const ClimateIntelligencePage: React.FC<ClimateIntelligencePageProps> = ({ location }) => {
  const [climate, setClimate] = useState<MonthlyClimate | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchMonthlyClimate(
        location.latitude,
        location.longitude,
        location.name,
        selectedYear,
        selectedMonth
      );
      setClimate(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [location.latitude, location.longitude, selectedYear, selectedMonth]);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1800px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#18324B] gap-3">
        <div>
          <h2 className="text-xl font-black text-[#EDF5FF] flex items-center gap-2">
            <BrainCircuit className="text-[#9A65F5]" size={24} />
            Climate Intelligence & Climatological Anomaly Engine
          </h2>
          <p className="text-xs text-[#91A5BB]">
            Monthly analytical evaluations against WMO 30-year climatological baseline normals
          </p>
        </div>

        {/* Month Selector Dropdown */}
        <div className="flex items-center space-x-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="bg-[#0B192B] border border-[#18324B] text-xs text-[#EDF5FF] px-3 py-1.5 rounded-lg outline-none"
          >
            {months.map((m, idx) => (
              <option key={m} value={idx + 1}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="bg-[#0B192B] border border-[#18324B] text-xs text-[#EDF5FF] px-3 py-1.5 rounded-lg outline-none"
          >
            {[2026, 2025, 2024, 2023, 2020, 2015].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading || !climate ? (
        <div className="text-center py-20 text-xs font-mono text-[#91A5BB]">
          COMPUTING STATISTICAL CLIMATOLOGICAL BASELINE & ANOMALIES...
        </div>
      ) : (
        <>
          {/* 4 Primary Climate KPI Cards with Anomalies */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* 1. Monthly Mean Temp */}
            <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#91A5BB] uppercase">
                <span>MEAN TEMPERATURE</span>
                <span className="text-[#20D9E8]">T_AVG</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-black text-[#EDF5FF]">
                  {climate.avg_temperature}°C
                </span>
                <div
                  className={`flex items-center text-xs font-mono font-bold px-2 py-0.5 rounded ${
                    climate.temp_anomaly >= 0
                      ? 'bg-[#F06565]/20 text-[#F06565]'
                      : 'bg-[#20D9E8]/20 text-[#20D9E8]'
                  }`}
                >
                  {climate.temp_anomaly >= 0 ? <TrendingUp size={13} className="mr-1" /> : <TrendingDown size={13} className="mr-1" />}
                  {climate.temp_anomaly > 0 ? `+${climate.temp_anomaly}` : climate.temp_anomaly}°C
                </div>
              </div>
              <div className="mt-2 text-[10px] text-[#57708C] font-mono">
                Historical Baseline: {climate.baseline_avg_temp}°C
              </div>
            </div>

            {/* 2. Monthly Precipitation */}
            <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#91A5BB] uppercase">
                <span>TOTAL PRECIPITATION</span>
                <span className="text-[#299CFF]">PRECIP</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-black text-[#EDF5FF]">
                  {climate.total_precipitation} mm
                </span>
                <div
                  className={`flex items-center text-xs font-mono font-bold px-2 py-0.5 rounded ${
                    climate.precip_anomaly_percent >= 0
                      ? 'bg-[#35D39A]/20 text-[#35D39A]'
                      : 'bg-[#F5B942]/20 text-[#F5B942]'
                  }`}
                >
                  {climate.precip_anomaly_percent > 0 ? `+${climate.precip_anomaly_percent}` : climate.precip_anomaly_percent}%
                </div>
              </div>
              <div className="mt-2 text-[10px] text-[#57708C] font-mono">
                Historical Baseline: {climate.baseline_total_precip} mm
              </div>
            </div>

            {/* 3. Rainy Days */}
            <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#91A5BB] uppercase">
                <span>RAINY DAYS (&gt;0.1mm)</span>
                <span className="text-[#35D39A]">WET DAYS</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-black text-[#EDF5FF]">
                  {climate.rainy_days}
                </span>
                <span className="text-xs text-[#91A5BB]">Peak: {climate.max_daily_rainfall} mm/day</span>
              </div>
              <div className="mt-2 text-[10px] text-[#57708C] font-mono">
                Measurable Rainfall Events
              </div>
            </div>

            {/* 4. Thermal Extremes */}
            <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#91A5BB] uppercase">
                <span>THERMAL ENVELOPE</span>
                <span className="text-[#F5B942]">RANGE</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-xl font-bold text-[#F5B942]">
                  {climate.min_temperature}° <span className="text-[#57708C]">to</span> {climate.max_temperature}°C
                </span>
              </div>
              <div className="mt-2 text-[10px] text-[#57708C] font-mono">
                Span: {(climate.max_temperature - climate.min_temperature).toFixed(1)}°C Variation
              </div>
            </div>
          </div>

          {/* Explainable Insights Box */}
          <div className="meteo-panel-highlight rounded-xl p-5 border border-[#20D9E8]/30 space-y-2">
            <div className="flex items-center space-x-2 text-[#20D9E8] text-xs font-mono font-bold uppercase tracking-wider">
              <Sparkles size={16} />
              <span>DYNAMIC EXPLAINABLE CLIMATOLOGICAL INSIGHTS</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {climate.insights.map((insight, idx) => (
                <div key={idx} className="flex items-start space-x-2 bg-[#081426]/70 p-3 rounded-lg border border-[#18324B]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#20D9E8] mt-1.5 flex-shrink-0" />
                  <p className="text-xs text-[#EDF5FF] leading-relaxed">{insight}</p>
                </div>
              ))}
            </div>
            <div className="pt-2 flex items-center justify-between text-[10px] font-mono text-[#57708C] border-t border-[#18324B]/60">
              <span>Method: {climate.calculation_method}</span>
              <span>Data Coverage: {climate.data_coverage}</span>
            </div>
          </div>

          {/* Daily Temperature Distribution in Selected Month */}
          <div className="meteo-panel rounded-xl p-6 border border-[#18324B]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-[#91A5BB] uppercase">
                {climate.city_name} // Daily Observations throughout {climate.month_name} {climate.year}
              </span>
              <span className="text-[10px] font-mono text-[#35D39A]">Mean, Max, Min Temperatures</span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={climate.daily_observations}>
                  <CartesianGrid stroke="#18324B" strokeDasharray="3 3" opacity={0.5} />
                  <XAxis dataKey="date" stroke="#57708C" fontSize={10} />
                  <YAxis stroke="#57708C" fontSize={10} unit="°C" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B192B',
                      borderColor: '#18324B',
                      borderRadius: '8px',
                      color: '#EDF5FF',
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="temp_max" stroke="#F5B942" strokeWidth={1.5} dot={false} name="Max Temp (°C)" />
                  <Line type="monotone" dataKey="temp_mean" stroke="#20D9E8" strokeWidth={2} dot={false} name="Mean Temp (°C)" />
                  <Line type="monotone" dataKey="temp_min" stroke="#299CFF" strokeWidth={1.5} dot={false} name="Min Temp (°C)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
