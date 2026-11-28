import React from 'react';
import {
  LayoutDashboard,
  CloudSun,
  Map,
  Layers,
  LineChart,
  History,
  BrainCircuit,
  Fingerprint,
  GitCompare,
  FileText,
  BellRing,
  Bot,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export type NavItemKey =
  | 'dashboard'
  | 'live-weather'
  | 'interactive-map'
  | 'radar-layers'
  | 'forecast-analytics'
  | 'historical-weather'
  | 'climate-intelligence'
  | 'climate-fingerprint'
  | 'city-comparison'
  | 'reports-studio'
  | 'alerts'
  | 'ai-assistant'
  | 'settings';

interface SidebarProps {
  activeTab: NavItemKey;
  onSelectTab: (tab: NavItemKey) => void;
  alertCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  alertCount,
  collapsed,
  onToggleCollapse,
}) => {
  const navItems: { key: NavItemKey; label: string; icon: React.ReactNode; badge?: number }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { key: 'live-weather', label: 'Live Weather', icon: <CloudSun size={18} /> },
    { key: 'interactive-map', label: 'Interactive Map', icon: <Map size={18} /> },
    { key: 'radar-layers', label: 'Radar & Layers', icon: <Layers size={18} /> },
    { key: 'forecast-analytics', label: 'Forecast Analytics', icon: <LineChart size={18} /> },
    { key: 'historical-weather', label: 'Historical Weather', icon: <History size={18} /> },
    { key: 'climate-intelligence', label: 'Climate Intelligence', icon: <BrainCircuit size={18} /> },
    { key: 'climate-fingerprint', label: 'Climate Fingerprint', icon: <Fingerprint size={18} /> },
    { key: 'city-comparison', label: 'City Comparison', icon: <GitCompare size={18} /> },
    { key: 'reports-studio', label: 'Reports Studio', icon: <FileText size={18} /> },
    { key: 'alerts', label: 'Alerts & Ops', icon: <BellRing size={18} />, badge: alertCount },
    { key: 'ai-assistant', label: 'AI Weather Assistant', icon: <Bot size={18} /> },
    { key: 'settings', label: 'Settings', icon: <Settings size={18} /> },
  ];

  return (
    <aside
      className={`h-[calc(100vh-4rem)] bg-[#081426] border-r border-[#18324B] flex flex-col transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onSelectTab(item.key)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center rounded-lg px-2.5 py-2 text-xs font-medium transition-all duration-200 group relative ${
                isActive
                  ? 'bg-gradient-to-r from-[#20D9E8]/20 to-[#299CFF]/10 text-[#20D9E8] border border-[#20D9E8]/40 shadow-[0_0_12px_rgba(32,217,232,0.15)]'
                  : 'text-[#91A5BB] hover:text-[#EDF5FF] hover:bg-[#0B192B]'
              }`}
            >
              <div
                className={`transition-colors flex-shrink-0 ${
                  isActive ? 'text-[#20D9E8]' : 'text-[#57708C] group-hover:text-[#EDF5FF]'
                }`}
              >
                {item.icon}
              </div>

              {!collapsed && (
                <span className="ml-3 truncate flex-1 text-left">{item.label}</span>
              )}

              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    collapsed ? 'absolute top-1 right-1' : ''
                  } bg-[#F06565] text-white`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Collapse/Expand Toggle Footer */}
      <div className="p-2 border-t border-[#18324B] bg-[#050B16]/50">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center py-1.5 text-xs text-[#57708C] hover:text-[#20D9E8] hover:bg-[#0B192B] rounded-lg transition-colors"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          {!collapsed && <span className="ml-2 text-[11px] font-mono">COLLAPSE</span>}
        </button>
      </div>
    </aside>
  );
};
