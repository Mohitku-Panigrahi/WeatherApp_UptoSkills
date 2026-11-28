import React, { useState } from 'react';
import { LocationItem, WeatherOverview } from '../types/weather';
import { CenterMap } from '../components/dashboard/CenterMap';
import { Layers, Eye, EyeOff, Sliders, Info, ShieldCheck } from 'lucide-react';

interface InteractiveMapPageProps {
  location: LocationItem;
  weather: WeatherOverview | null;
  activeLayers: Record<string, boolean>;
  onToggleLayer: (id: string) => void;
}

export const InteractiveMapPage: React.FC<InteractiveMapPageProps> = ({
  location,
  weather,
  activeLayers,
  onToggleLayer,
}) => {
  const [activeOpacity, setActiveOpacity] = useState(80);

  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1800px] mx-auto h-[calc(100vh-5rem)] flex flex-col">
      {/* Page Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[#18324B]">
        <div>
          <h2 className="text-lg font-bold text-[#EDF5FF] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#20D9E8]" />
            Interactive Spatial Weather Map
          </h2>
          <p className="text-xs text-[#91A5BB]">
            Global meteorological GIS exploration with high-resolution atmospheric layers and RainViewer radar
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <div className="bg-[#0B192B] px-3 py-1.5 rounded-lg border border-[#18324B] text-[#91A5BB]">
            Station: <span className="text-[#EDF5FF] font-semibold">{location.name}</span> ({location.latitude.toFixed(2)}°, {location.longitude.toFixed(2)}°)
          </div>
        </div>
      </div>

      {/* Main Map Box */}
      <div className="flex-1 rounded-xl overflow-hidden border border-[#18324B] shadow-2xl relative">
        {weather && (
          <CenterMap
            location={location}
            current={weather.current}
            alerts={weather.active_alerts}
            activeLayers={activeLayers}
            onToggleLayer={onToggleLayer}
            fullScreenMode={true}
          />
        )}
      </div>
    </div>
  );
};
