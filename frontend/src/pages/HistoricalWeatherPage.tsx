import React, { useState, useEffect } from 'react';
import { LocationItem } from '../types/weather';
import { fetchWeatherHistory } from '../services/api';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { History } from 'lucide-react';

interface HistoricalWeatherPageProps {
  location: LocationItem;
}

export const HistoricalWeatherPage: React.FC<HistoricalWeatherPageProps> = ({ location }) => {
  const [rangePreset, setRangePreset] = useState<'7d' | '30d' | '90d' | '12m'>('30d');
  const [loading, setLoading] = useState(true);
  const [historyData, setHistoryData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const calculateDates = (preset: '7d' | '30d' | '90d' | '12m') => {
    const end = new Date();
    end.setDate(end.getDate() - 1);
    const start = new Date(end);

    if (preset === '7d') start.setDate(start.getDate() - 7);
    else if (preset === '30d') start.setDate(start.getDate() - 30);
    else if (preset === '90d') start.setDate(start.getDate() - 90);
    else if (preset === '12m') start.setFullYear(start.getFullYear() - 1);

    const fmt = (d: Date) => d.toISOString().split('T')[0];
    return { startDate: fmt(start), endDate: fmt(end) };
  };

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    const { startDate, endDate } = calculateDates(rangePreset);

    try {
      const data = await fetchWeatherHistory(location.latitude, location.longitude, startDate, endDate);
      setHistoryData(data);
    } catch (err: any) {
      setError(err.message || 'Historical archive fetch failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [location.latitude, location.longitude, rangePreset]);

  // Format daily records
  const daily = historyData?.daily || {};
  const times = daily.time || [];
  const maxTemps = daily.temperature_2m_max || [];
  const minTemps = daily.temperature_2m_min || [];
  const precips = daily.precipitation_sum || [];

  const chartData = times.map((t: string, idx: number) => ({
    date: t,
    tmax: maxTemps[idx] !== null ? Math.round(maxTemps[idx]) : null,
    tmin: minTemps[idx] !== null ? Math.round(minTemps[idx]) : null,
    precip: precips[idx] !== null ? precips[idx] : 0,
  }));

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1800px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#18324B] gap-3">
        <div>
          <h2 className="text-xl font-black text-[#EDF5FF] flex items-center gap-2">
            <History className="text-[#20D9E8]" size={22} />
            Historical Weather Observations & Reanalysis Archive
          </h2>
          <p className="text-xs text-[#91A5BB]">
            Observed station measurements and ECMWF ERA5 reanalysis data back to 1940
          </p>
        </div>

        {/* Range Preset Buttons */}
        <div className="flex items-center space-x-1.5 bg-[#0B192B] p-1 rounded-lg border border-[#18324B] text-xs font-mono">
          {(['7d', '30d', '90d', '12m'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setRangePreset(p)}
              className={`px-3 py-1 rounded transition-colors ${
                rangePreset === p
                  ? 'bg-[#20D9E8]/20 text-[#20D9E8] border border-[#20D9E8]/40'
                  : 'text-[#91A5BB] hover:text-[#EDF5FF]'
              }`}
            >
              {p === '7d' ? '7 Days' : p === '30d' ? '30 Days' : p === '90d' ? '90 Days' : '12 Months'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-xs font-mono text-[#91A5BB]">
          RETRIEVING HISTORICAL OBSERVATION REPOSITORY...
        </div>
      ) : error ? (
        <div className="meteo-panel p-4 rounded-xl border border-[#F06565]/40 text-xs text-[#F06565]">
          {error}
        </div>
      ) : (
        <>
          {/* Temperature Historical Chart */}
          <div className="meteo-panel rounded-xl p-6 border border-[#18324B]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-[#91A5BB] uppercase">
                {location.name} // Historical Temperature Swing (Tmax & Tmin)
              </span>
              <span className="text-[10px] font-mono text-[#35D39A]">ECMWF ERA5 Verified Records</span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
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
                  <Area type="monotone" dataKey="tmax" stroke="#F5B942" fill="#F5B942" fillOpacity={0.15} name="Max Temperature (°C)" />
                  <Area type="monotone" dataKey="tmin" stroke="#20D9E8" fill="#20D9E8" fillOpacity={0.15} name="Min Temperature (°C)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Historical Precipitation Chart */}
          <div className="meteo-panel rounded-xl p-6 border border-[#18324B]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-[#91A5BB] uppercase">
                {location.name} // Historical Daily Precipitation (mm)
              </span>
              <span className="text-[10px] font-mono text-[#20D9E8]">Accumulated Rain Days</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid stroke="#18324B" strokeDasharray="3 3" opacity={0.5} />
                  <XAxis dataKey="date" stroke="#57708C" fontSize={10} />
                  <YAxis stroke="#299CFF" fontSize={10} unit=" mm" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B192B',
                      borderColor: '#18324B',
                      borderRadius: '8px',
                      color: '#EDF5FF',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="precip" fill="#299CFF" name="Precipitation (mm)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
