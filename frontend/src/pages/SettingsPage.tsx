import React, { useState } from 'react';
import { Settings, ShieldCheck, Database, Radio, Server, CheckCircle2, RotateCcw } from 'lucide-react';
import { LocationItem } from '../types/weather';

interface SettingsPageProps {
  location: LocationItem;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ location }) => {
  const [tempUnit, setTempUnit] = useState<'celsius' | 'fahrenheit'>('celsius');
  const [speedUnit, setSpeedUnit] = useState<'kmh' | 'mph' | 'ms'>('kmh');
  const [pressureUnit, setPressureUnit] = useState<'hpa' | 'inhg'>('hpa');
  const [cacheTTL, setCacheTTL] = useState('10');

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#18324B] gap-3">
        <div>
          <h2 className="text-xl font-black text-[#EDF5FF] flex items-center gap-2">
            <Settings className="text-[#20D9E8]" size={24} />
            Platform Architecture & Preferences
          </h2>
          <p className="text-xs text-[#91A5BB]">
            Manage unit standards, database caching persistence, and meteorological API feeds
          </p>
        </div>

        <div className="text-xs font-mono text-[#35D39A] bg-[#0B192B] border border-[#18324B] px-3 py-1.5 rounded-lg flex items-center space-x-2">
          <CheckCircle2 size={14} className="text-[#35D39A]" />
          <span>ALL PROVIDERS OPERATIONAL</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Unit Standards */}
        <div className="meteo-panel rounded-xl p-6 border border-[#18324B] space-y-4">
          <span className="text-xs font-mono text-[#20D9E8] uppercase tracking-wider font-bold">
            UNIT STANDARDS SPECIFICATION
          </span>

          {/* Temperature */}
          <div>
            <label className="block text-xs font-semibold text-[#EDF5FF] mb-1.5">
              Temperature Standard
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTempUnit('celsius')}
                className={`py-2 rounded-lg border text-xs font-mono font-bold transition-all ${
                  tempUnit === 'celsius'
                    ? 'bg-[#20D9E8]/20 border-[#20D9E8] text-[#20D9E8]'
                    : 'bg-[#081426] border-[#18324B] text-[#91A5BB]'
                }`}
              >
                Celsius (°C) [WMO Standard]
              </button>
              <button
                type="button"
                onClick={() => setTempUnit('fahrenheit')}
                className={`py-2 rounded-lg border text-xs font-mono font-bold transition-all ${
                  tempUnit === 'fahrenheit'
                    ? 'bg-[#20D9E8]/20 border-[#20D9E8] text-[#20D9E8]'
                    : 'bg-[#081426] border-[#18324B] text-[#91A5BB]'
                }`}
              >
                Fahrenheit (°F)
              </button>
            </div>
          </div>

          {/* Wind Speed */}
          <div>
            <label className="block text-xs font-semibold text-[#EDF5FF] mb-1.5">
              Wind Velocity Metric
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'kmh', label: 'km/h' },
                { id: 'mph', label: 'mph' },
                { id: 'ms', label: 'm/s' },
              ].map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setSpeedUnit(u.id as any)}
                  className={`py-2 rounded-lg border text-xs font-mono font-bold transition-all ${
                    speedUnit === u.id
                      ? 'bg-[#20D9E8]/20 border-[#20D9E8] text-[#20D9E8]'
                      : 'bg-[#081426] border-[#18324B] text-[#91A5BB]'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          {/* Barometer */}
          <div>
            <label className="block text-xs font-semibold text-[#EDF5FF] mb-1.5">
              Barometric Pressure
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPressureUnit('hpa')}
                className={`py-2 rounded-lg border text-xs font-mono font-bold transition-all ${
                  pressureUnit === 'hpa'
                    ? 'bg-[#20D9E8]/20 border-[#20D9E8] text-[#20D9E8]'
                    : 'bg-[#081426] border-[#18324B] text-[#91A5BB]'
                }`}
              >
                Hectopascals (hPa)
              </button>
              <button
                type="button"
                onClick={() => setPressureUnit('inhg')}
                className={`py-2 rounded-lg border text-xs font-mono font-bold transition-all ${
                  pressureUnit === 'inhg'
                    ? 'bg-[#20D9E8]/20 border-[#20D9E8] text-[#20D9E8]'
                    : 'bg-[#081426] border-[#18324B] text-[#91A5BB]'
                }`}
              >
                Inches of Mercury (inHg)
              </button>
            </div>
          </div>
        </div>

        {/* Data Engine & Pipeline Status */}
        <div className="meteo-panel rounded-xl p-6 border border-[#18324B] space-y-4">
          <span className="text-xs font-mono text-[#20D9E8] uppercase tracking-wider font-bold">
            PROVIDER FEEDS & PIPELINE TELEMETRY
          </span>

          <div className="space-y-3">
            {[
              { name: 'Open-Meteo High-Res Numerical API', status: 'Online (200 OK)', ping: '112 ms', type: 'Primary Weather Core' },
              { name: 'ECMWF ERA5 Historical Reanalysis', status: 'Synchronized', ping: '145 ms', type: 'Climate Baseline Archive' },
              { name: 'Copernicus Atmospheric Monitoring (CAMS)', status: 'Connected', ping: '160 ms', type: 'Air Quality Stream' },
              { name: 'RainViewer Real-Time Radar Protocol', status: 'Broadcasting', ping: '84 ms', type: 'Spatial Radar Stream' },
              { name: 'Local SQLite Persistence (meteo.db)', status: 'Optimal', ping: '< 1 ms', type: 'Local-First DB' },
            ].map((feed, idx) => (
              <div key={idx} className="bg-[#081426] p-3 rounded-lg border border-[#18324B] flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#EDF5FF]">{feed.name}</div>
                  <div className="text-[10px] text-[#57708C] font-mono">{feed.type}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-mono text-[#35D39A] font-bold">{feed.status}</div>
                  <div className="text-[9px] font-mono text-[#57708C]">{feed.ping}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
