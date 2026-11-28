import React, { useState, useEffect } from 'react';
import { fetchLayersConfig } from '../services/api';
import { WeatherLayer } from '../types/weather';
import {
  Layers,
  Eye,
  EyeOff,
  Radio,
  Sliders,
  CheckCircle,
  Clock,
  Sparkles,
} from 'lucide-react';

interface RadarLayersPageProps {
  activeLayers: Record<string, boolean>;
  onToggleLayer: (id: string) => void;
}

export const RadarLayersPage: React.FC<RadarLayersPageProps> = ({
  activeLayers,
  onToggleLayer,
}) => {
  const [layers, setLayers] = useState<WeatherLayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [opacityMap, setOpacityMap] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchLayersConfig()
      .then((data: any) => {
        setLayers(data.layers);
        const opacities: Record<string, number> = {};
        data.layers.forEach((l: any) => {
          opacities[l.id] = Math.round(l.default_opacity * 100);
        });
        setOpacityMap(opacities);
      })
      .catch((err: any) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleOpacityChange = (layerId: string, val: number) => {
    setOpacityMap((prev) => ({ ...prev, [layerId]: val }));
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1800px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#18324B] gap-3">
        <div>
          <h2 className="text-xl font-black text-[#EDF5FF] flex items-center gap-2">
            <Layers className="text-[#20D9E8]" size={22} />
            Atmospheric Radar & Visualization Layers Studio
          </h2>
          <p className="text-xs text-[#91A5BB]">
            Manage spatial grid layers, color scales, opacity blending, and real-time radar feeds
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-[#0B192B] border border-[#18324B] px-3 py-1.5 rounded-lg text-xs font-mono">
          <Radio size={14} className="text-[#35D39A] animate-pulse" />
          <span className="text-[#EDF5FF]">RainViewer Real-Time Radar Active</span>
        </div>
      </div>

      {/* Layers Grid */}
      {loading ? (
        <div className="text-center py-12 text-xs font-mono text-[#91A5BB]">
          LOADING LAYER CATALOG...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {layers.map((layer) => {
            const isActive = !!activeLayers[layer.id];
            const opacity = opacityMap[layer.id] ?? 80;

            return (
              <div
                key={layer.id}
                className={`meteo-panel rounded-xl p-4 border transition-all duration-200 ${
                  isActive ? 'border-[#20D9E8]/40 shadow-[0_0_15px_rgba(32,217,232,0.1)]' : 'border-[#18324B]'
                }`}
              >
                {/* Header & Toggle */}
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-[10px] font-mono text-[#20D9E8] uppercase tracking-wider">
                      {layer.category} // {layer.unit}
                    </span>
                    <h3 className="text-sm font-bold text-[#EDF5FF]">{layer.name}</h3>
                  </div>

                  <button
                    onClick={() => onToggleLayer(layer.id)}
                    className={`p-2 rounded-lg border transition-colors flex items-center space-x-1.5 text-xs ${
                      isActive
                        ? 'bg-[#20D9E8]/20 border-[#20D9E8]/40 text-[#20D9E8]'
                        : 'bg-[#081426] border-[#18324B] text-[#57708C] hover:text-[#EDF5FF]'
                    }`}
                  >
                    {isActive ? <Eye size={14} /> : <EyeOff size={14} />}
                    <span className="text-[11px] font-medium">{isActive ? 'Active' : 'Off'}</span>
                  </button>
                </div>

                {/* Opacity Slider */}
                <div className="bg-[#081426]/70 rounded-lg p-2.5 border border-[#18324B]/50 mb-3">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#91A5BB] mb-1.5">
                    <span className="flex items-center gap-1">
                      <Sliders size={11} className="text-[#20D9E8]" /> Layer Opacity
                    </span>
                    <span className="text-[#EDF5FF]">{opacity}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={opacity}
                    disabled={!isActive}
                    onChange={(e) => handleOpacityChange(layer.id, parseInt(e.target.value))}
                    className="w-full h-1 bg-[#18324B] rounded-lg appearance-none cursor-pointer accent-[#20D9E8] disabled:opacity-40"
                  />
                </div>

                {/* Legend Scale */}
                <div className="space-y-1.5 mb-3">
                  <div className="text-[10px] font-mono text-[#57708C] uppercase">Color Scale</div>
                  <div className="flex rounded-md overflow-hidden h-2.5">
                    {layer.legend.map((item: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex-1"
                        style={{ backgroundColor: item.color }}
                        title={`${item.label} ${layer.unit}`}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-[9px] font-mono text-[#57708C]">
                    {layer.legend.map((item: any, idx: number) => (
                      <span key={idx}>{item.label}</span>
                    ))}
                  </div>
                </div>

                {/* Attribution & Timestamp */}
                <div className="pt-2 border-t border-[#18324B]/50 flex items-center justify-between text-[10px] font-mono text-[#57708C]">
                  <span className="truncate max-w-[180px]">{layer.attribution}</span>
                  <span className="flex items-center gap-1 text-[#20D9E8]">
                    <Clock size={10} /> {layer.last_updated}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
