import React from 'react';
import { LocationItem, WeatherOverview, WeatherAlert } from '../types/weather';
import { CenterMap } from '../components/dashboard/CenterMap';
import { RightForecastPanel } from '../components/dashboard/RightForecastPanel';
import { BottomMetrics } from '../components/dashboard/BottomMetrics';
import { TimelinePlayback } from '../components/dashboard/TimelinePlayback';
import {
  Activity,
  Database,
  Globe2,
  Cpu,
  ShieldCheck,
  Radio,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

interface DashboardPageProps {
  location: LocationItem;
  weather: WeatherOverview | null;
  loading: boolean;
  activeLayers: Record<string, boolean>;
  onToggleLayer: (id: string) => void;
  onOpenAssistant: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  location,
  weather,
  loading,
  activeLayers,
  onToggleLayer,
  onOpenAssistant,
}) => {
  if (loading || !weather) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="relative w-12 h-12 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-[#20D9E8]/30 animate-ping" />
          <div className="w-8 h-8 rounded-full border-2 border-[#20D9E8] border-t-transparent animate-spin" />
        </div>
        <p className="text-xs font-mono text-[#91A5BB] tracking-wider uppercase">
          SYNCHRONIZING WITH METEOROLOGICAL STATIONS...
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1800px] mx-auto">
      {/* 1. HERO OPERATIONAL BANNER (Direct Match to Reference Image Top Banner) */}
      <div className="meteo-panel rounded-2xl p-6 border border-[#18324B] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#20D9E8]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-[#9A65F5]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-[10px] font-mono tracking-widest text-[#20D9E8] uppercase bg-[#20D9E8]/10 px-2.5 py-1 rounded-md border border-[#20D9E8]/30">
              OPERATIONAL SUITE
            </span>
            <h1 className="mt-2 text-2xl lg:text-3xl font-black text-[#EDF5FF] tracking-tight">
              Built for Predictability.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#20D9E8] via-[#299CFF] to-[#9A65F5]">
                Designed for Operations.
              </span>
            </h1>
            <p className="mt-1.5 text-xs text-[#91A5BB] leading-relaxed">
              Meteo Intelligence is a professional climate analytics platform delivering real-time forecasts, multi-layer spatial visualizations, and AI-powered insights for mission-critical decisions.
            </p>
          </div>

          {/* 4 Feature Badges (Matching Reference Top Left Pills) */}
          <div className="grid grid-cols-2 gap-2.5 w-full lg:w-auto">
            <div className="flex items-center space-x-2 bg-[#081426]/80 px-3 py-2 rounded-xl border border-[#18324B]">
              <TrendingUp size={15} className="text-[#20D9E8]" />
              <div>
                <div className="text-[11px] font-bold text-[#EDF5FF]">Real-Time Data</div>
                <div className="text-[9px] text-[#57708C]">Live updates</div>
              </div>
            </div>

            <div className="flex items-center space-x-2 bg-[#081426]/80 px-3 py-2 rounded-xl border border-[#18324B]">
              <Cpu size={15} className="text-[#9A65F5]" />
              <div>
                <div className="text-[11px] font-bold text-[#EDF5FF]">AI Intelligence</div>
                <div className="text-[9px] text-[#57708C]">Smart insights</div>
              </div>
            </div>

            <div className="flex items-center space-x-2 bg-[#081426]/80 px-3 py-2 rounded-xl border border-[#18324B]">
              <Globe2 size={15} className="text-[#299CFF]" />
              <div>
                <div className="text-[11px] font-bold text-[#EDF5FF]">Global Coverage</div>
                <div className="text-[9px] text-[#57708C]">Worldwide data</div>
              </div>
            </div>

            <div className="flex items-center space-x-2 bg-[#081426]/80 px-3 py-2 rounded-xl border border-[#18324B]">
              <ShieldCheck size={15} className="text-[#35D39A]" />
              <div>
                <div className="text-[11px] font-bold text-[#EDF5FF]">Enterprise Grade</div>
                <div className="text-[9px] text-[#57708C]">Secure & reliable</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. PRIMARY OPERATIONAL GRID (Center Map + Right Forecast Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Central Weather Map & Floating Overlays (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          <CenterMap
            location={location}
            current={weather.current}
            alerts={weather.active_alerts}
            activeLayers={activeLayers}
            onToggleLayer={onToggleLayer}
          />

          {/* Timeline Playback Controls & Atmospheric Variable Legends */}
          <TimelinePlayback />

          {/* Bottom Operational Metrics Dials */}
          <BottomMetrics
            current={weather.current}
            hourlyTrends={weather.hourly}
          />
        </div>

        {/* Right-Side Forecast Panel (4 Cols) */}
        <div className="lg:col-span-4">
          <RightForecastPanel
            current={weather.current}
            hourly={weather.hourly}
            daily={weather.daily}
            airQuality={weather.air_quality}
            alerts={weather.active_alerts}
          />
        </div>
      </div>

      {/* 3. BOTTOM OPERATIONAL TELEMETRY STRIP (Matching Reference Image Footer) */}
      <div className="meteo-panel rounded-xl p-4 border border-[#18324B]">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center divide-y md:divide-y-0 md:divide-x divide-[#18324B]/70">
          <div className="flex items-center justify-center space-x-3 pt-2 md:pt-0">
            <Database size={20} className="text-[#20D9E8]" />
            <div className="text-left">
              <div className="text-base font-black text-[#EDF5FF] font-mono">200+</div>
              <div className="text-[10px] text-[#91A5BB]">Data Sources</div>
            </div>
          </div>

          <div className="flex items-center justify-center space-x-3 pt-2 md:pt-0">
            <Globe2 size={20} className="text-[#299CFF]" />
            <div className="text-left">
              <div className="text-base font-black text-[#EDF5FF] font-mono">98%</div>
              <div className="text-[10px] text-[#91A5BB]">Global Coverage</div>
            </div>
          </div>

          <div className="flex items-center justify-center space-x-3 pt-2 md:pt-0">
            <Radio size={20} className="text-[#9A65F5]" />
            <div className="text-left">
              <div className="text-base font-black text-[#EDF5FF] font-mono">1.2M+</div>
              <div className="text-[10px] text-[#91A5BB]">Forecast Points</div>
            </div>
          </div>

          <div className="flex items-center justify-center space-x-3 pt-2 md:pt-0">
            <ShieldCheck size={20} className="text-[#35D39A]" />
            <div className="text-left">
              <div className="text-base font-black text-[#EDF5FF] font-mono">99.9%</div>
              <div className="text-[10px] text-[#91A5BB]">Uptime SLA</div>
            </div>
          </div>

          <div className="flex items-center justify-center space-x-3 pt-2 md:pt-0">
            <Cpu size={20} className="text-[#20D9E8]" />
            <div className="text-left">
              <div className="text-base font-black text-[#EDF5FF] font-mono">24/7</div>
              <div className="text-[10px] text-[#91A5BB]">AI Monitoring</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
