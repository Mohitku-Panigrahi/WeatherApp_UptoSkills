import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LocationItem, CurrentWeather, WeatherAlert } from '../../types/weather';
import { Layers, Eye, EyeOff, ShieldAlert, Wind, Droplets, Thermometer, CloudRain, Maximize2 } from 'lucide-react';

interface CenterMapProps {
  location: LocationItem;
  current: CurrentWeather;
  alerts: WeatherAlert[];
  activeLayers: Record<string, boolean>;
  onToggleLayer: (layerId: string) => void;
  fullScreenMode?: boolean;
}

export const CenterMap: React.FC<CenterMapProps> = ({
  location,
  current,
  alerts,
  activeLayers,
  onToggleLayer,
  fullScreenMode = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const radarLayerRef = useRef<L.TileLayer | null>(null);
  const [radarTimestamp, setRadarTimestamp] = useState<number | null>(null);
  const [showLayerPanel, setShowLayerPanel] = useState(true);

  // Fetch RainViewer radar timestamp for real-time precipitation radar tiles
  useEffect(() => {
    fetch('https://api.rainviewer.com/public/weather-maps.json')
      .then((res) => res.json())
      .then((data) => {
        if (data.radar && data.radar.past && data.radar.past.length > 0) {
          const latest = data.radar.past[data.radar.past.length - 1];
          setRadarTimestamp(latest.time);
        }
      })
      .catch((err) => console.log('Radar feed unavailable:', err));
  }, []);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [location.latitude, location.longitude],
        zoom: 6,
        zoomControl: false,
        attributionControl: false,
      });

      // High-performance dark canvas map tiles (100% free, zero API key required)
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16,
        attribution: 'Esri, HERE, Garmin',
      }).addTo(map);

      // Boundary lines & city reference labels (Zero API key required)
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16,
        opacity: 0.8,
      }).addTo(map);

      // Custom Zoom Control at bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    map.setView([location.latitude, location.longitude], 6);

    // Create / Update Pulsing Pin Marker
    if (markerRef.current) {
      markerRef.current.remove();
    }

    const customIcon = L.divIcon({
      className: 'custom-weather-pin',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="absolute w-8 h-8 rounded-full bg-[#20D9E8]/30 animate-ping"></div>
          <div class="relative w-7 h-7 rounded-full bg-[#0B192B] border-2 border-[#20D9E8] shadow-[0_0_12px_#20D9E8] flex items-center justify-center text-[10px] font-bold text-[#EDF5FF]">
            ${Math.round(current.temperature)}°
          </div>
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const marker = L.marker([location.latitude, location.longitude], { icon: customIcon }).addTo(map);
    marker.bindPopup(`
      <div style="font-family: inherit; padding: 4px;">
        <div style="font-weight: bold; font-size: 13px; color: #EDF5FF; margin-bottom: 2px;">${location.name}</div>
        <div style="font-size: 11px; color: #20D9E8;">${current.weather_description} • ${current.temperature}°C</div>
        <div style="font-size: 10px; color: #91A5BB; margin-top: 4px;">
          Wind: ${current.wind_speed} km/h • Hum: ${current.relative_humidity}% • Press: ${current.pressure} hPa
        </div>
      </div>
    `);

    markerRef.current = marker;

    // Invalidate map size after render
    setTimeout(() => {
      map.invalidateSize();
    }, 250);
  }, [location.latitude, location.longitude, current.temperature, current.weather_description]);

  // Handle Radar Reflectivity Layer Toggle
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (activeLayers.rainfall && radarTimestamp) {
      if (!radarLayerRef.current) {
        const radar = L.tileLayer(
          `https://tilecache.rainviewer.com/v2/radar/${radarTimestamp}/256/{z}/{x}/{y}/2/1_1.png`,
          {
            opacity: 0.75,
            zIndex: 100,
          }
        );
        radar.addTo(map);
        radarLayerRef.current = radar;
      }
    } else {
      if (radarLayerRef.current) {
        radarLayerRef.current.remove();
        radarLayerRef.current = null;
      }
    }
  }, [activeLayers.rainfall, radarTimestamp]);

  const activeAlert = alerts.length > 0 ? alerts[0] : null;

  return (
    <div className={`relative w-full ${fullScreenMode ? 'h-full' : 'h-[500px]'} rounded-xl overflow-hidden border border-[#18324B] shadow-2xl`}>
      {/* Map Target Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Floating Weather Layers Control Panel (Matching Reference Top Left) */}
      <div className="absolute top-4 left-4 z-20">
        <div className="meteo-panel rounded-lg p-2.5 w-48 border border-[#18324B]/80 shadow-2xl">
          <div className="flex items-center justify-between pb-2 border-b border-[#18324B]/80 mb-2">
            <span className="text-[10px] font-mono tracking-wider text-[#91A5BB] uppercase flex items-center gap-1.5">
              <Layers size={13} className="text-[#20D9E8]" />
              LAYERS
            </span>
            <button
              onClick={() => setShowLayerPanel(!showLayerPanel)}
              className="text-[#57708C] hover:text-[#EDF5FF] text-[10px]"
            >
              {showLayerPanel ? 'Hide' : 'Show'}
            </button>
          </div>

          {showLayerPanel && (
            <div className="space-y-1.5 text-xs">
              {[
                { id: 'wind', label: 'Wind', icon: <Wind size={12} />, pct: '100%' },
                { id: 'rainfall', label: 'Rainfall / Radar', icon: <Droplets size={12} />, pct: '80%' },
                { id: 'temperature', label: 'Temperature', icon: <Thermometer size={12} />, pct: '60%' },
                { id: 'clouds', label: 'Clouds', icon: <CloudRain size={12} />, pct: '100%' },
                { id: 'pressure', label: 'Pressure MSL', icon: <Layers size={12} />, pct: '60%' },
              ].map((layer) => {
                const isActive = !!activeLayers[layer.id];
                return (
                  <div
                    key={layer.id}
                    onClick={() => onToggleLayer(layer.id)}
                    className="flex items-center justify-between px-2 py-1.5 rounded cursor-pointer hover:bg-[#12243C] transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <span className={isActive ? 'text-[#20D9E8]' : 'text-[#57708C]'}>
                        {layer.icon}
                      </span>
                      <span className={`text-[11px] ${isActive ? 'text-[#EDF5FF]' : 'text-[#57708C]'}`}>
                        {layer.label}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-[10px] font-mono text-[#57708C]">{layer.pct}</span>
                      {isActive ? (
                        <Eye size={12} className="text-[#20D9E8]" />
                      ) : (
                        <EyeOff size={12} className="text-[#57708C]" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Floating Storm / Severe Conditions Card (Matching Reference Center Left) */}
      {activeAlert ? (
        <div className="absolute bottom-6 left-4 z-20 max-w-xs meteo-panel rounded-lg p-3 border border-[#F06565]/40 shadow-2xl">
          <div className="flex items-center space-x-2 text-[#F06565] mb-1.5">
            <ShieldAlert size={16} className="animate-pulse" />
            <span className="text-xs font-bold tracking-wide uppercase">{activeAlert.title}</span>
          </div>
          <p className="text-[11px] text-[#EDF5FF] leading-snug line-clamp-2">{activeAlert.message}</p>
          <div className="mt-2 pt-2 border-t border-[#18324B] flex items-center justify-between text-[10px] font-mono text-[#91A5BB]">
            <span>Severity: <span className="text-[#F06565] uppercase font-bold">{activeAlert.severity}</span></span>
            <span>Live Radar Active</span>
          </div>
        </div>
      ) : (
        <div className="absolute bottom-6 left-4 z-20 meteo-panel rounded-lg px-3 py-2 border border-[#18324B]/80 text-[11px] text-[#91A5BB] flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-[#35D39A]" />
          <span>Operational monitoring: No active severe warnings at station</span>
        </div>
      )}
    </div>
  );
};
