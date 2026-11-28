import React, { useState, useEffect } from 'react';
import { LocationItem } from '../types/weather';
import { compareCities, fetchSavedCities } from '../services/api';
import { GitCompare, Trash2 } from 'lucide-react';

interface CityComparisonPageProps {
  currentLocation: LocationItem;
}

export const CityComparisonPage: React.FC<CityComparisonPageProps> = ({ currentLocation }) => {
  const [selectedCities, setSelectedCities] = useState<LocationItem[]>([
    currentLocation,
    { name: 'London', country: 'United Kingdom', latitude: 51.5074, longitude: -0.1278 },
  ]);
  const [comparisonResult, setComparisonResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [savedPool, setSavedPool] = useState<LocationItem[]>([]);

  useEffect(() => {
    fetchSavedCities().then((cities: LocationItem[]) => setSavedPool(cities)).catch(() => {});
  }, []);

  const runComparison = async () => {
    if (selectedCities.length < 2) return;
    setLoading(true);
    try {
      const data = await compareCities(selectedCities);
      setComparisonResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runComparison();
  }, [selectedCities]);

  const addCity = (city: LocationItem) => {
    if (selectedCities.length >= 4) return;
    if (selectedCities.some((c) => c.name === city.name)) return;
    setSelectedCities((prev) => [...prev, city]);
  };

  const removeCity = (index: number) => {
    if (selectedCities.length <= 2) return;
    setSelectedCities((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1800px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#18324B] gap-3">
        <div>
          <h2 className="text-xl font-black text-[#EDF5FF] flex items-center gap-2">
            <GitCompare className="text-[#20D9E8]" size={24} />
            Multi-Station Cross-Comparison & Delta Analysis
          </h2>
          <p className="text-xs text-[#91A5BB]">
            Evaluate real-time thermodynamic variances and monthly climate baselines across 2 to 4 stations
          </p>
        </div>

        {/* Quick Add Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto">
          <span className="text-[10px] font-mono text-[#57708C] uppercase">Add Station:</span>
          {[
            { name: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503 },
            { name: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522 },
            { name: 'Dubai', country: 'United Arab Emirates', latitude: 25.2048, longitude: 55.2708 },
            { name: 'Sydney', country: 'Australia', latitude: -33.8688, longitude: 151.2093 },
          ].map((c) => (
            <button
              key={c.name}
              onClick={() => addCity(c)}
              className="px-2 py-1 bg-[#0B192B] border border-[#18324B] hover:border-[#20D9E8] rounded-md text-[11px] text-[#EDF5FF] transition-colors whitespace-nowrap cursor-pointer"
            >
              + {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Delta Diagnostics Highlight */}
      {comparisonResult?.deltas && Object.keys(comparisonResult.deltas).length > 0 && (
        <div className="meteo-panel-highlight rounded-xl p-4 border border-[#20D9E8]/30 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#20D9E8] animate-ping" />
            <div>
              <div className="text-[10px] font-mono text-[#20D9E8] uppercase tracking-wider font-bold">
                OPERATIONAL DELTA ANALYSIS
              </div>
              <div className="text-xs text-[#EDF5FF] font-medium mt-0.5">
                {comparisonResult.deltas.warmer_city} is currently warmer by{' '}
                <span className="text-[#20D9E8] font-bold">
                  {Math.abs(comparisonResult.deltas.temp_diff)}°C
                </span>{' '}
                with a wind difference of {Math.abs(comparisonResult.deltas.wind_diff)} km/h.
              </div>
            </div>
          </div>
          <div className="text-[10px] font-mono text-[#91A5BB]">
            Updated: {comparisonResult.comparison_time}
          </div>
        </div>
      )}

      {/* Side-by-Side City Grid */}
      {loading ? (
        <div className="text-center py-20 text-xs font-mono text-[#91A5BB]">
          COMPUTING METEOROLOGICAL COMPARISON MATRIX...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {comparisonResult?.cities?.map((city: any, idx: number) => (
            <div
              key={idx}
              className="meteo-panel rounded-xl p-5 border border-[#18324B] flex flex-col justify-between space-y-4 relative"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono text-[#20D9E8] uppercase">
                    STATION // 0{idx + 1}
                  </span>
                  <h3 className="text-lg font-bold text-[#EDF5FF]">{city.city}</h3>
                  <div className="text-[10px] text-[#91A5BB]">{city.country || 'Global'}</div>
                </div>

                {selectedCities.length > 2 && (
                  <button
                    onClick={() => removeCity(idx)}
                    className="text-[#57708C] hover:text-[#F06565] transition-colors p-1"
                    title="Remove Station"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              {/* Current Temperature & Condition */}
              <div className="flex items-center justify-between py-2 border-y border-[#18324B]/70">
                <div>
                  <div className="text-3xl font-black text-[#EDF5FF] tracking-tight">
                    {Math.round(city.temperature)}°C
                  </div>
                  <div className="text-[10px] text-[#91A5BB]">
                    Feels like {Math.round(city.apparent_temperature)}°C
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-[#EDF5FF]">{city.condition}</div>
                  <div className="text-[10px] text-[#57708C]">{city.description}</div>
                </div>
              </div>

              {/* Detailed Real-Time Variables */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#91A5BB]">Humidity:</span>
                  <span className="text-[#EDF5FF] font-mono font-medium">{city.humidity}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#91A5BB]">Wind Velocity:</span>
                  <span className="text-[#EDF5FF] font-mono font-medium">{city.wind_speed} km/h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#91A5BB]">Precipitation:</span>
                  <span className="text-[#EDF5FF] font-mono font-medium">{city.precipitation} mm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#91A5BB]">Barometer (MSL):</span>
                  <span className="text-[#EDF5FF] font-mono font-medium">{city.pressure} hPa</span>
                </div>
              </div>

              {/* Climatological Monthly Benchmark */}
              <div className="bg-[#081426] p-3 rounded-xl border border-[#18324B]/70 space-y-1">
                <div className="text-[10px] font-mono text-[#20D9E8] uppercase">MONTHLY CLIMATE NORMAL</div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#91A5BB]">Monthly Avg:</span>
                  <span className="text-[#EDF5FF] font-mono">{city.monthly_avg_temp}°C</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#91A5BB]">Temp Anomaly:</span>
                  <span className={`font-mono font-bold ${city.temp_anomaly >= 0 ? 'text-[#F06565]' : 'text-[#20D9E8]'}`}>
                    {city.temp_anomaly > 0 ? `+${city.temp_anomaly}` : city.temp_anomaly}°C
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
