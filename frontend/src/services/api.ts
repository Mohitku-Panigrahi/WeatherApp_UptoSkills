import {
  LocationItem,
  WeatherOverview,
  MonthlyClimate,
  ClimateFingerprint,
  WeatherLayer,
  GeneratedReportItem,
  WeatherAlert,
  AssistantResponse
} from '../types/weather';

const API_BASE = '/api/v1';

export async function fetchLocations(query: string): Promise<LocationItem[]> {
  if (!query || query.trim().length < 2) return [];
  const res = await fetch(`${API_BASE}/locations/search?query=${encodeURIComponent(query)}`);
  if (!res.ok) return [];
  return res.json();
}

export async function fetchSavedCities(): Promise<LocationItem[]> {
  const res = await fetch(`${API_BASE}/locations/saved`);
  if (!res.ok) throw new Error('Failed to fetch saved cities');
  return res.json();
}

export async function addSavedCity(city: Partial<LocationItem>): Promise<LocationItem> {
  const res = await fetch(`${API_BASE}/locations/saved`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(city),
  });
  if (!res.ok) throw new Error('Failed to save city');
  return res.json();
}

export async function deleteSavedCity(cityId: number): Promise<void> {
  await fetch(`${API_BASE}/locations/saved/${cityId}`, { method: 'DELETE' });
}

export async function fetchWeatherOverview(
  latitude: number,
  longitude: number,
  city: string,
  country?: string
): Promise<WeatherOverview> {
  const url = `${API_BASE}/weather/overview?latitude=${latitude}&longitude=${longitude}&city=${encodeURIComponent(city)}${
    country ? `&country=${encodeURIComponent(country)}` : ''
  }`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch weather overview');
  return res.json();
}

export async function fetchWeatherPlayback(
  latitude: number,
  longitude: number,
  date?: string
): Promise<{ date: string; frames: any[]; total_frames: number }> {
  const url = `${API_BASE}/weather/playback?latitude=${latitude}&longitude=${longitude}${
    date ? `&date=${date}` : ''
  }`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch playback frames');
  return res.json();
}

export async function fetchWeatherHistory(
  latitude: number,
  longitude: number,
  startDate: string,
  endDate: string
): Promise<any> {
  const res = await fetch(
    `${API_BASE}/weather/history?latitude=${latitude}&longitude=${longitude}&start_date=${startDate}&end_date=${endDate}`
  );
  if (!res.ok) throw new Error('Failed to fetch historical archive');
  return res.json();
}

export async function fetchLayersConfig(): Promise<{ status: string; layers: WeatherLayer[]; radar_feed: any }> {
  const res = await fetch(`${API_BASE}/layers/config`);
  if (!res.ok) throw new Error('Failed to fetch layers configuration');
  return res.json();
}

export async function fetchMonthlyClimate(
  latitude: number,
  longitude: number,
  cityName: string,
  year?: number,
  month?: number
): Promise<MonthlyClimate> {
  let url = `${API_BASE}/climate/monthly?latitude=${latitude}&longitude=${longitude}&city_name=${encodeURIComponent(cityName)}`;
  if (year) url += `&year=${year}`;
  if (month) url += `&month=${month}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to calculate monthly climate');
  return res.json();
}

export async function fetchClimateFingerprint(
  latitude: number,
  longitude: number,
  cityName: string,
  country?: string
): Promise<ClimateFingerprint> {
  let url = `${API_BASE}/climate/fingerprint?latitude=${latitude}&longitude=${longitude}&city_name=${encodeURIComponent(cityName)}`;
  if (country) url += `&country=${encodeURIComponent(country)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to generate climate fingerprint');
  return res.json();
}

export async function compareCities(locations: Partial<LocationItem>[]): Promise<any> {
  const res = await fetch(`${API_BASE}/compare/cities`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ locations }),
  });
  if (!res.ok) throw new Error('Failed to compare cities');
  return res.json();
}

export async function generateReport(payload: {
  city_name: string;
  latitude: number;
  longitude: number;
  report_type: string;
  start_date: string;
  end_date: string;
  export_format: string;
  notes?: string;
}): Promise<GeneratedReportItem> {
  const res = await fetch(`${API_BASE}/reports/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to generate report');
  return res.json();
}

export async function fetchReportsList(): Promise<GeneratedReportItem[]> {
  const res = await fetch(`${API_BASE}/reports/list`);
  if (!res.ok) return [];
  return res.json();
}

export async function fetchAlerts(): Promise<WeatherAlert[]> {
  const res = await fetch(`${API_BASE}/alerts`);
  if (!res.ok) return [];
  return res.json();
}

export async function markAlertRead(alertId: number): Promise<void> {
  await fetch(`${API_BASE}/alerts/${alertId}/read`, { method: 'POST' });
}

export async function markAllAlertsRead(): Promise<void> {
  await fetch(`${API_BASE}/alerts/read-all`, { method: 'POST' });
}

export async function fetchAlertConfigs(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/alerts/configs`);
  if (!res.ok) return [];
  return res.json();
}

export async function updateAlertConfig(configId: number, payload: any): Promise<any> {
  const res = await fetch(`${API_BASE}/alerts/configs/${configId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function queryAssistant(
  query: string,
  cityName: string,
  latitude: number,
  longitude: number,
  contextData?: any
): Promise<AssistantResponse> {
  const res = await fetch(`${API_BASE}/assistant/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query,
      city_name: cityName,
      latitude,
      longitude,
      context_data: contextData,
    }),
  });
  if (!res.ok) throw new Error('Assistant query failed');
  return res.json();
}
