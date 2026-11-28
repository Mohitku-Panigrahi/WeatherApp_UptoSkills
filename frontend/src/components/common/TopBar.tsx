import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Sparkles,
  Bell,
  Star,
  Globe,
  Radio,
  ChevronDown,
  Layers,
  Clock,
  Compass
} from 'lucide-react';
import { LocationItem } from '../../types/weather';
import { fetchLocations } from '../../services/api';

interface TopBarProps {
  selectedLocation: LocationItem;
  onSelectLocation: (loc: LocationItem) => void;
  onToggleAssistant: () => void;
  alertCount: number;
  onOpenAlerts: () => void;
  isSaved: boolean;
  onToggleSave: () => void;
  user?: { email: string; name: string } | null;
  onLogout?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  selectedLocation,
  onSelectLocation,
  onToggleAssistant,
  alertCount,
  onOpenAlerts,
  isSaved,
  onToggleSave,
  user,
  onLogout,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<LocationItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);

  // Live UTC Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const utcString = now.toISOString().slice(11, 19) + ' UTC';
      setCurrentTime(utcString);
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Search Debounce
  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const data = await fetchLocations(searchQuery);
        setResults(data);
        setIsOpen(true);
      } catch (err) {
        console.error('Search error', err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatCoord = (lat: number, lon: number) => {
    const latStr = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
    return `${latStr}, ${lonStr}`;
  };

  return (
    <header className="h-16 border-b border-[#18324B] bg-[#081426]/90 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-40">
      {/* Brand Logo & Title */}
      <div className="flex items-center space-x-3">
        <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-[#20D9E8]/20 via-[#299CFF]/15 to-transparent border border-[#20D9E8]/40 shadow-[0_0_12px_rgba(32,217,232,0.3)]">
          <Globe className="w-5 h-5 text-[#20D9E8] animate-pulse" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-bold text-sm tracking-wider text-[#EDF5FF]">METEO</span>
            <span className="font-light text-sm tracking-widest text-[#20D9E8]">INTELLIGENCE</span>
          </div>
          <p className="text-[10px] text-[#57708C] uppercase tracking-wider font-mono">
            COMMAND SUITE // v1.0
          </p>
        </div>
      </div>

      {/* Global City Search Bar with Autocomplete Dropdown */}
      <div ref={searchRef} className="relative w-80 max-w-md hidden md:block">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-[#57708C] absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => searchQuery.length >= 2 && setIsOpen(true)}
            placeholder="Search global stations, cities, airports..."
            className="w-full bg-[#0B192B] border border-[#18324B] focus:border-[#20D9E8] text-xs text-[#EDF5FF] placeholder-[#57708C] rounded-lg pl-9 pr-8 py-2 outline-none transition-all duration-200 shadow-inner"
          />
          {isSearching && (
            <div className="absolute right-3 w-3 h-3 border-2 border-[#20D9E8] border-t-transparent rounded-full animate-spin" />
          )}
        </div>

        {/* Dropdown Results */}
        {isOpen && results.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#0B192B] border border-[#18324B] rounded-lg shadow-2xl overflow-hidden z-50 divide-y divide-[#18324B]">
            {results.map((loc, idx) => (
              <button
                key={`${loc.name}-${loc.latitude}-${idx}`}
                onClick={() => {
                  onSelectLocation(loc);
                  setIsOpen(false);
                  setSearchQuery('');
                }}
                className="w-full text-left px-3 py-2.5 hover:bg-[#12243C] transition-colors flex items-center justify-between group"
              >
                <div>
                  <div className="text-xs font-semibold text-[#EDF5FF] group-hover:text-[#20D9E8] transition-colors">
                    {loc.name}
                  </div>
                  <div className="text-[10px] text-[#91A5BB]">
                    {loc.admin1 ? `${loc.admin1}, ` : ''}{loc.country || 'Global'}
                  </div>
                </div>
                <span className="text-[10px] font-mono text-[#57708C]">
                  {formatCoord(loc.latitude, loc.longitude)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Location Pill & Star */}
      <div className="flex items-center space-x-2 bg-[#0B192B] border border-[#18324B] px-3 py-1.5 rounded-lg text-xs">
        <Compass className="w-3.5 h-3.5 text-[#20D9E8]" />
        <span className="font-semibold text-[#EDF5FF] max-w-[120px] truncate">
          {selectedLocation.name}
        </span>
        <span className="text-[10px] font-mono text-[#91A5BB]">
          {formatCoord(selectedLocation.latitude, selectedLocation.longitude)}
        </span>
        <button
          onClick={onToggleSave}
          title={isSaved ? "Saved in favourites" : "Save to favourites"}
          className="ml-1 p-0.5 text-[#57708C] hover:text-[#F5B942] transition-colors"
        >
          <Star className={`w-3.5 h-3.5 ${isSaved ? 'text-[#F5B942] fill-[#F5B942]' : ''}`} />
        </button>
      </div>

      {/* Action Badges & Buttons */}
      <div className="flex items-center space-x-3">
        {/* AI Assistant Button */}
        <button
          onClick={onToggleAssistant}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#EDF5FF] bg-gradient-to-r from-[#9A65F5]/20 to-[#20D9E8]/20 border border-[#9A65F5]/40 hover:border-[#9A65F5] transition-all duration-200 shadow-[0_0_10px_rgba(154,101,245,0.2)]"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#9A65F5]" />
          <span>AI Assistant</span>
        </button>

        {/* Live Status & Clock */}
        <div className="hidden lg:flex items-center space-x-2 bg-[#0B192B] border border-[#18324B] px-2.5 py-1.5 rounded-lg text-xs font-mono">
          <span className="flex items-center space-x-1 text-[#35D39A]">
            <span className="w-2 h-2 rounded-full bg-[#35D39A] animate-ping" />
            <span className="font-bold text-[10px]">LIVE</span>
          </span>
          <span className="text-[#91A5BB] text-[11px]">{currentTime}</span>
        </div>

        {/* Alerts Bell Notification */}
        <button
          onClick={onOpenAlerts}
          className="relative p-2 rounded-lg bg-[#0B192B] border border-[#18324B] hover:border-[#F5B942]/50 text-[#91A5BB] hover:text-[#EDF5FF] transition-colors"
          title="Operational Warnings"
        >
          <Bell className="w-4 h-4" />
          {alertCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#F06565] text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse">
              {alertCount}
            </span>
          )}
        </button>

        {/* User Workspace Profile with Logout */}
        <div className="flex items-center space-x-2 bg-[#0B192B] border border-[#18324B] px-2.5 py-1.5 rounded-lg text-xs">
          <div className="w-2 h-2 rounded-full bg-[#20D9E8]" />
          <span className="text-[#EDF5FF] font-medium hidden sm:inline">
            {user?.name || 'Global Ops'}
          </span>
          {onLogout && (
            <button
              onClick={onLogout}
              title="Sign Out to Zen Login"
              className="ml-1 text-[10px] text-[#57708C] hover:text-[#F06565] transition-colors font-mono uppercase pl-1 border-l border-[#18324B]"
            >
              Exit
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
