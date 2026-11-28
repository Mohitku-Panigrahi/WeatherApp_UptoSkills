import React, { useState, useEffect } from 'react';
import { LocationItem, ClimateFingerprint } from '../types/weather';
import { fetchClimateFingerprint } from '../services/api';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Fingerprint } from 'lucide-react';

interface ClimateFingerprintPageProps {
  location: LocationItem;
}

export const ClimateFingerprintPage: React.FC<ClimateFingerprintPageProps> = ({ location }) => {
  const [fingerprint, setFingerprint] = useState<ClimateFingerprint | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchClimateFingerprint(location.latitude, location.longitude, location.name, location.country)
      .then((data: ClimateFingerprint) => setFingerprint(data))
      .catch((err: any) => console.error(err))
      .finally(() => setLoading(false));
  }, [location.latitude, location.longitude, location.name]);

  if (loading || !fingerprint) {
    return (
      <div className="text-center py-24 text-xs font-mono text-[#91A5BB]">
        PROFILING CITY CLIMATIC FINGERPRINT & MULTI-AXIS RADAR METRICS...
      </div>
    );
  }

  // Format Radar data
  const radarData = [
    { subject: 'Thermal Intensity', A: fingerprint.radar_scores.thermal_intensity, fullMark: 100 },
    { subject: 'Precipitation', A: fingerprint.radar_scores.precipitation, fullMark: 100 },
    { subject: 'Seasonality', A: fingerprint.radar_scores.seasonality, fullMark: 100 },
    { subject: 'Windiness', A: fingerprint.radar_scores.windiness, fullMark: 100 },
    { subject: 'Humidity', A: fingerprint.radar_scores.humidity, fullMark: 100 },
    { subject: 'Stability', A: fingerprint.radar_scores.stability, fullMark: 100 },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1800px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#18324B] gap-3">
        <div>
          <h2 className="text-xl font-black text-[#EDF5FF] flex items-center gap-2">
            <Fingerprint className="text-[#20D9E8]" size={24} />
            Metropolitan Climate Fingerprint™ & Bioclimatic Signature
          </h2>
          <p className="text-xs text-[#91A5BB]">
            Multi-axial thermodynamic footprint profiling thermal extremity, seasonal swing, and precipitation rhythm
          </p>
        </div>

        <div className="bg-[#0B192B] border border-[#18324B] px-3.5 py-1.5 rounded-lg text-xs font-mono text-[#20D9E8]">
          SIGNATURE ID // {location.name.toUpperCase()}
        </div>
      </div>

      {/* 4 Critical Signature Identifiers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
          <div className="text-[10px] font-mono text-[#91A5BB] uppercase">ANNUAL MEAN TEMP</div>
          <div className="text-2xl font-black text-[#EDF5FF] mt-1">{fingerprint.annual_avg_temp}°C</div>
          <div className="text-[10px] text-[#57708C] mt-1">Multi-year climatological baseline</div>
        </div>

        <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
          <div className="text-[10px] font-mono text-[#91A5BB] uppercase">ANNUAL PRECIPITATION</div>
          <div className="text-2xl font-black text-[#299CFF] mt-1">{fingerprint.annual_total_precip} mm</div>
          <div className="text-[10px] text-[#57708C] mt-1">Hydrological budget accumulation</div>
        </div>

        <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
          <div className="text-[10px] font-mono text-[#91A5BB] uppercase">SEASONAL THERMAL SWING</div>
          <div className="text-2xl font-black text-[#F5B942] mt-1">Δ {fingerprint.seasonal_temp_variation}°C</div>
          <div className="text-[10px] text-[#57708C] mt-1">Hottest month vs coldest month</div>
        </div>

        <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
          <div className="text-[10px] font-mono text-[#91A5BB] uppercase">ATMOSPHERIC MOISTURE</div>
          <div className="text-2xl font-black text-[#35D39A] mt-1">{fingerprint.avg_humidity}% RH</div>
          <div className="text-[10px] text-[#57708C] mt-1">Mean relative boundary humidity</div>
        </div>
      </div>

      {/* Main Grid: Radar Chart & Extremes Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Radar Profile Chart (6 Cols) */}
        <div className="lg:col-span-6 meteo-panel rounded-xl p-6 border border-[#18324B] flex flex-col items-center">
          <div className="w-full flex items-center justify-between text-xs font-mono text-[#91A5BB] uppercase mb-2">
            <span>6-AXIS CLIMATE POLYGON</span>
            <span className="text-[#20D9E8]">NORMALIZED (0-100)</span>
          </div>

          <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#18324B" />
                <PolarAngleAxis dataKey="subject" stroke="#91A5BB" fontSize={11} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#57708C" fontSize={9} />
                <Radar
                  name={location.name}
                  dataKey="A"
                  stroke="#20D9E8"
                  fill="#20D9E8"
                  fillOpacity={0.4}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Extreme Periods & Climatological Timeline (6 Cols) */}
        <div className="lg:col-span-6 meteo-panel rounded-xl p-6 border border-[#18324B] space-y-4">
          <div className="text-xs font-mono text-[#91A5BB] uppercase">
            {location.name} // CLIMATOLOGICAL EXTREME PERIODS
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-[#081426] p-3 rounded-xl border border-[#18324B]">
              <div className="text-[10px] font-mono text-[#F06565] uppercase">HOTTEST PERIOD</div>
              <div className="text-sm font-bold text-[#EDF5FF] mt-1">{fingerprint.hottest_period}</div>
            </div>

            <div className="bg-[#081426] p-3 rounded-xl border border-[#18324B]">
              <div className="text-[10px] font-mono text-[#20D9E8] uppercase">COLDEST PERIOD</div>
              <div className="text-sm font-bold text-[#EDF5FF] mt-1">{fingerprint.coldest_period}</div>
            </div>

            <div className="bg-[#081426] p-3 rounded-xl border border-[#18324B]">
              <div className="text-[10px] font-mono text-[#299CFF] uppercase">WETTEST PERIOD</div>
              <div className="text-sm font-bold text-[#EDF5FF] mt-1">{fingerprint.wettest_period}</div>
            </div>

            <div className="bg-[#081426] p-3 rounded-xl border border-[#18324B]">
              <div className="text-[10px] font-mono text-[#F5B942] uppercase">DRIEST PERIOD</div>
              <div className="text-sm font-bold text-[#EDF5FF] mt-1">{fingerprint.driest_period}</div>
            </div>
          </div>

          {/* 12-Month Temperature Cycle Area Chart */}
          <div className="pt-2">
            <div className="text-[11px] font-mono text-[#91A5BB] uppercase mb-2">
              12-Month Thermal & Precipitation Annual Rhythm
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={fingerprint.monthly_profiles}>
                  <CartesianGrid stroke="#18324B" strokeDasharray="3 3" opacity={0.5} />
                  <XAxis dataKey="month_name" stroke="#57708C" fontSize={10} />
                  <YAxis yAxisId="t" stroke="#20D9E8" fontSize={10} unit="°" />
                  <YAxis yAxisId="p" orientation="right" stroke="#299CFF" fontSize={10} unit="mm" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B192B',
                      borderColor: '#18324B',
                      borderRadius: '8px',
                      color: '#EDF5FF',
                    }}
                  />
                  <Area yAxisId="t" type="monotone" dataKey="avg_temp" stroke="#20D9E8" fill="#20D9E8" fillOpacity={0.2} name="Mean Temp (°C)" />
                  <Area yAxisId="p" type="monotone" dataKey="total_precip" stroke="#299CFF" fill="#299CFF" fillOpacity={0.2} name="Precipitation (mm)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
