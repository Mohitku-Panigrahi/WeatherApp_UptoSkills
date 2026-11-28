import React, { useState, useEffect } from 'react';
import {
  fetchAlerts,
  fetchAlertConfigs,
  updateAlertConfig,
  markAlertRead,
  markAllAlertsRead,
} from '../services/api';
import { WeatherAlert } from '../types/weather';
import {
  BellRing,
  Sliders,
  CheckCircle,
  AlertTriangle,
  ShieldAlert,
  Clock,
  Eye,
} from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [configs, setConfigs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [alertsData, configsData] = await Promise.all([
        fetchAlerts(),
        fetchAlertConfigs(),
      ]);
      setAlerts(alertsData);
      setConfigs(configsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggle = async (cfg: any) => {
    try {
      const updated = await updateAlertConfig(cfg.id, { enabled: !cfg.enabled });
      setConfigs((prev) => prev.map((c) => (c.id === cfg.id ? updated : c)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleThresholdChange = async (cfg: any, newThreshold: number) => {
    try {
      const updated = await updateAlertConfig(cfg.id, { threshold: newThreshold });
      setConfigs((prev) => prev.map((c) => (c.id === cfg.id ? updated : c)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkRead = async (id: number) => {
    await markAlertRead(id);
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, is_read: true } : a)));
  };

  const handleMarkAllRead = async () => {
    await markAllAlertsRead();
    setAlerts((prev) => prev.map((a) => ({ ...a, is_read: true })));
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1800px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#18324B] gap-3">
        <div>
          <h2 className="text-xl font-black text-[#EDF5FF] flex items-center gap-2">
            <BellRing className="text-[#F5B942]" size={24} />
            Meteorological Alert Management & Threshold Engine
          </h2>
          <p className="text-xs text-[#91A5BB]">
            Configure custom operational safety triggers and inspect synoptic warning history
          </p>
        </div>

        <button
          onClick={handleMarkAllRead}
          className="px-3 py-1.5 bg-[#0B192B] border border-[#18324B] hover:border-[#20D9E8] rounded-lg text-xs font-mono text-[#EDF5FF] transition-colors"
        >
          Mark All As Acknowledged
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 1. Configurable Trigger Thresholds (6 Cols) */}
        <div className="lg:col-span-6 meteo-panel rounded-xl p-6 border border-[#18324B] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#20D9E8] uppercase tracking-wider font-bold">
              THRESHOLD TRIGGER SPECIFICATIONS
            </span>
            <span className="text-[10px] font-mono text-[#57708C]">OPERATIONAL RULES</span>
          </div>

          <div className="space-y-3">
            {configs.map((cfg) => (
              <div
                key={cfg.id}
                className="bg-[#081426] p-4 rounded-xl border border-[#18324B] space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        cfg.enabled ? 'bg-[#35D39A]' : 'bg-[#57708C]'
                      }`}
                    />
                    <span className="text-xs font-bold text-[#EDF5FF]">{cfg.name}</span>
                  </div>

                  <button
                    onClick={() => handleToggle(cfg)}
                    className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold transition-colors ${
                      cfg.enabled
                        ? 'bg-[#35D39A]/20 text-[#35D39A] border border-[#35D39A]/40'
                        : 'bg-[#18324B] text-[#57708C]'
                    }`}
                  >
                    {cfg.enabled ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>

                {/* Slider / Value Control */}
                <div className="flex items-center space-x-4 pt-1">
                  <input
                    type="range"
                    min={1}
                    max={cfg.metric === 'temp_max' ? 55 : cfg.metric === 'wind_max' ? 120 : cfg.metric === 'rain_max' ? 80 : 300}
                    value={cfg.threshold}
                    disabled={!cfg.enabled}
                    onChange={(e) => handleThresholdChange(cfg, parseFloat(e.target.value))}
                    className="flex-1 h-1.5 bg-[#18324B] rounded-lg appearance-none cursor-pointer accent-[#20D9E8] disabled:opacity-40"
                  />
                  <span className="w-16 text-right text-xs font-mono font-bold text-[#20D9E8]">
                    {cfg.threshold} {cfg.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Synoptic Alert History Registry (6 Cols) */}
        <div className="lg:col-span-6 meteo-panel rounded-xl p-6 border border-[#18324B] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#91A5BB] uppercase font-bold">
              OPERATIONAL ALERTS AUDIT LOG
            </span>
            <span className="text-[10px] font-mono text-[#F5B942]">{alerts.length} Records</span>
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin">
            {alerts.length > 0 ? (
              alerts.map((al) => (
                <div
                  key={al.id}
                  className={`p-3.5 rounded-xl border text-xs transition-all ${
                    al.severity === 'danger'
                      ? 'bg-[#F06565]/10 border-[#F06565]/40 text-[#EDF5FF]'
                      : 'bg-[#F5B942]/10 border-[#F5B942]/40 text-[#EDF5FF]'
                  } ${al.is_read ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle size={14} className={al.severity === 'danger' ? 'text-[#F06565]' : 'text-[#F5B942]'} />
                      {al.title}
                    </span>
                    <span className="text-[10px] font-mono text-[#57708C]">
                      {al.location_name}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#91A5BB] leading-snug my-1.5">{al.message}</p>

                  <div className="flex items-center justify-between text-[10px] font-mono pt-2 border-t border-[#18324B]/50">
                    <span className="text-[#57708C]">{al.created_at?.slice(0, 16)} UTC</span>
                    {!al.is_read && al.id && (
                      <button
                        onClick={() => handleMarkRead(al.id!)}
                        className="text-[#20D9E8] hover:underline"
                      >
                        Acknowledge
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16 text-xs font-mono text-[#57708C]">
                All alert buffers clear. No threshold events triggered.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
