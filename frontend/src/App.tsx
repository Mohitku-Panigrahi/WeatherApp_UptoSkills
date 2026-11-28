import React, { useState, useEffect } from 'react';
import { LocationItem, WeatherOverview } from './types/weather';
import {
  fetchSavedCities,
  addSavedCity,
  deleteSavedCity,
  fetchWeatherOverview,
  fetchAlerts,
} from './services/api';
import { TopBar } from './components/common/TopBar';
import { Sidebar, NavItemKey } from './components/common/Sidebar';
import { AIAssistantModal } from './components/assistant/AIAssistantModal';

// Pages
import { DashboardPage } from './pages/DashboardPage';
import { LiveWeatherPage } from './pages/LiveWeatherPage';
import { InteractiveMapPage } from './pages/InteractiveMapPage';
import { RadarLayersPage } from './pages/RadarLayersPage';
import { ForecastAnalyticsPage } from './pages/ForecastAnalyticsPage';
import { HistoricalWeatherPage } from './pages/HistoricalWeatherPage';
import { ClimateIntelligencePage } from './pages/ClimateIntelligencePage';
import { ClimateFingerprintPage } from './pages/ClimateFingerprintPage';
import { CityComparisonPage } from './pages/CityComparisonPage';
import { ReportsStudioPage } from './pages/ReportsStudioPage';
import { AlertsPage } from './pages/AlertsPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';

const DEFAULT_LOCATION: LocationItem = {
  name: 'New York',
  country: 'United States',
  latitude: 40.7128,
  longitude: -74.0060,
  timezone: 'America/New_York',
  is_default: true,
};

export function App() {
  const [currentUser, setCurrentUser] = useState<{ email: string; name: string } | null>(() => {
    try {
      const saved = localStorage.getItem('zen_weather_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState<NavItemKey>('dashboard');
  const [selectedLocation, setSelectedLocation] = useState<LocationItem>(DEFAULT_LOCATION);
  const [weather, setWeather] = useState<WeatherOverview | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [savedCities, setSavedCities] = useState<LocationItem[]>([]);
  const [alertCount, setAlertCount] = useState<number>(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false);

  // Active Map Weather Layers
  const [activeLayers, setActiveLayers] = useState<Record<string, boolean>>({
    wind: true,
    rainfall: true,
    temperature: true,
    clouds: false,
    pressure: false,
  });

  const toggleLayer = (layerId: string) => {
    setActiveLayers((prev) => ({ ...prev, [layerId]: !prev[layerId] }));
  };

  // Load Saved Cities
  useEffect(() => {
    fetchSavedCities()
      .then((cities) => {
        setSavedCities(cities);
        const def = cities.find((c) => c.is_default);
        if (def) setSelectedLocation(def);
      })
      .catch((err) => console.error('Failed to load saved cities:', err));
  }, []);

  // Load Weather whenever selected location changes
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchWeatherOverview(
      selectedLocation.latitude,
      selectedLocation.longitude,
      selectedLocation.name,
      selectedLocation.country
    )
      .then((data) => {
        if (isMounted) {
          setWeather(data);
          setAlertCount(data.active_alerts?.length || 0);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Weather overview load failed:', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedLocation.latitude, selectedLocation.longitude, selectedLocation.name]);

  const isSaved = savedCities.some(
    (c) =>
      c.name.toLowerCase() === selectedLocation.name.toLowerCase() &&
      Math.abs(c.latitude - selectedLocation.latitude) < 0.05
  );

  const toggleSaveCity = async () => {
    try {
      if (isSaved) {
        const found = savedCities.find((c) => c.name === selectedLocation.name);
        if (found && found.id) {
          await deleteSavedCity(found.id);
          setSavedCities((prev) => prev.filter((c) => c.id !== found.id));
        }
      } else {
        const newCity = await addSavedCity({
          name: selectedLocation.name,
          country: selectedLocation.country,
          latitude: selectedLocation.latitude,
          longitude: selectedLocation.longitude,
          timezone: selectedLocation.timezone,
        });
        setSavedCities((prev) => [...prev, newCity]);
      }
    } catch (err) {
      console.error('Toggle save error:', err);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('zen_weather_user');
  };

  if (!currentUser) {
    return (
      <LoginPage
        onLogin={(user) => {
          setCurrentUser(user);
          localStorage.setItem('zen_weather_user', JSON.stringify(user));
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#050B16] text-[#EDF5FF] flex flex-col font-sans select-none antialiased">
      {/* Persistent Top Navigation Bar */}
      <TopBar
        selectedLocation={selectedLocation}
        onSelectLocation={(loc) => setSelectedLocation(loc)}
        onToggleAssistant={() => setIsAssistantOpen(!isAssistantOpen)}
        alertCount={alertCount}
        onOpenAlerts={() => setActiveTab('alerts')}
        isSaved={isSaved}
        onToggleSave={toggleSaveCity}
        user={currentUser}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            if (tab === 'ai-assistant') {
              setIsAssistantOpen(true);
            } else {
              setActiveTab(tab);
            }
          }}
          alertCount={alertCount}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Primary Page Canvas */}
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-[#050B16] via-[#081426] to-[#050B16]">
          {activeTab === 'dashboard' && (
            <DashboardPage
              location={selectedLocation}
              weather={weather}
              loading={loading}
              activeLayers={activeLayers}
              onToggleLayer={toggleLayer}
              onOpenAssistant={() => setIsAssistantOpen(true)}
            />
          )}

          {activeTab === 'live-weather' && (
            <LiveWeatherPage location={selectedLocation} weather={weather} />
          )}

          {activeTab === 'interactive-map' && (
            <InteractiveMapPage
              location={selectedLocation}
              weather={weather}
              activeLayers={activeLayers}
              onToggleLayer={toggleLayer}
            />
          )}

          {activeTab === 'radar-layers' && (
            <RadarLayersPage
              activeLayers={activeLayers}
              onToggleLayer={toggleLayer}
            />
          )}

          {activeTab === 'forecast-analytics' && (
            <ForecastAnalyticsPage location={selectedLocation} weather={weather} />
          )}

          {activeTab === 'historical-weather' && (
            <HistoricalWeatherPage location={selectedLocation} />
          )}

          {activeTab === 'climate-intelligence' && (
            <ClimateIntelligencePage location={selectedLocation} />
          )}

          {activeTab === 'climate-fingerprint' && (
            <ClimateFingerprintPage location={selectedLocation} />
          )}

          {activeTab === 'city-comparison' && (
            <CityComparisonPage currentLocation={selectedLocation} />
          )}

          {activeTab === 'reports-studio' && (
            <ReportsStudioPage location={selectedLocation} />
          )}

          {activeTab === 'alerts' && <AlertsPage />}

          {activeTab === 'settings' && <SettingsPage location={selectedLocation} />}
        </main>
      </div>

      {/* Floating AI Weather Assistant Panel */}
      <AIAssistantModal
        location={selectedLocation}
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        contextWeather={weather}
      />
    </div>
  );
}

export default App;
