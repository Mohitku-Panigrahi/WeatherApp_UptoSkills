# METEO INTELLIGENCE
### Built for Predictability. Designed for Operations.

**METEO INTELLIGENCE** is a professional-grade Weather Intelligence and Climate Analytics Platform. Combining real-time meteorological monitoring, interactive GIS spatial visualization, historical reanalysis, climatological anomaly detection, and automated report synthesis, the platform is designed for mission-critical environmental awareness.

---

## 📸 Visual Design System & Operational Interface

The user interface strictly adheres to the **Neo Lux Futurism / Precision Meteorological Command-Center** aesthetic:
- **Base Canvas**: Dark Navy (`#050B16`), Secondary Atmospheric (`#081426`), Panel (`#0B192B`), Subtle Border (`#18324B`)
- **Accents**: Neon Cyan (`#20D9E8`), Electric Blue (`#299CFF`), Purple (`#9A65F5`), Emerald (`#35D39A`), Warning Amber (`#F5B942`), Alert Red (`#F06565`)
- **Atmospheric Layering**: Glassmorphism translucent backdrops with subtle blur and high-signal typography.
- **Micro-Gauges & Dials**: 6 circular gauges for Wind 10m heading/gusts, Rainfall mm/h rate, Barometric pressure trend, Relative humidity & dew point, UV solar index, and Optical visibility.

---

## 🚀 Key Modules & Capabilities

1. **Operational Weather Dashboard**
   - Central GIS map with selected station highlighting and live station pin.
   - Floating layer switches (Wind, Rainfall/Radar, Temperature, Clouds, Pressure).
   - Floating Severe Conditions / Storm Alert overlay card.
   - Right forecast panel: Current conditions, 24h hourly ticker, 10-day forecast envelope, EPA US Air Quality Index (AQI), and station alerts.
   - 6 bottom circular gauges + 24-hour synoptic pressure trend area chart.
   - 24-frame hourly Timeline Scrubber with play/pause, speed controls, and atmospheric gradient legends.

2. **Interactive Spatial Map & Radar**
   - Leaflet GIS with CartoDB Dark Matter tiles.
   - Integration with RainViewer Real-Time Radar Protocol for live spatial radar reflectivity.
   - Dynamic layer opacity controls, color scale legends, and provider attributions.

3. **Forecast Analytics Studio**
   - High-density Recharts time series for temperature curve, precipitation bars, wind velocity/gusts, humidity, and barometric pressure.
   - Switchable horizons: 24 Hours, 48 Hours, 7 Days.
   - Dynamic data-grounded narrative summary engine.

4. **Historical Weather Archive**
   - Deep query interface connecting to ECMWF ERA5 reanalysis and WMO stations.
   - Range presets: Last 7 Days, Last 30 Days, Last 90 Days, Last 12 Months.
   - Dual-axis thermal swings (Tmax / Tmin) and daily precipitation volume graphs.

5. **Climate Intelligence Engine**
   - Climatological anomaly calculation against genuine WMO 30-year normal baselines (1991–2020).
   - Monthly metrics: Mean temperature, thermal anomaly ($$\Delta T$$), total precipitation, rainfall anomaly ($$\Delta P\%$$), rainy days count ($$>0.1$$ mm), and peak daily rainfall.
   - Dynamically generated explainable insights.

6. **Bioclimatic Climate Fingerprint™**
   - 6-axis normalized radar polygon (Thermal Intensity, Precipitation, Seasonality, Windiness, Humidity, Stability).
   - Multi-year extreme periods: Hottest, coldest, wettest, and driest calendar periods.
   - 12-month annual thermal and precipitation cycle.

7. **Multi-Station City Comparison**
   - Side-by-side comparative diagnostics for 2 to 4 stations.
   - Automated delta analysis (e.g., Warmer city by $$X^\circ\text{C}$$, wind delta, humidity gap).

8. **Reports Studio & Document Synthesis**
   - **PDF Reports**: Formal meteorological dossiers generated via **ReportLab** with metadata tables, executive summaries, KPI blocks, and daily observation logs.
   - **Excel Workbooks**: Multi-sheet formatted workbooks generated via **OpenPyXL** with styling, headers, and formulas.
   - **CSV Datasets**: RFC4180 normalized records generated via **Pandas**.
   - Download vault preserving previous generation records.

9. **Weather Alerts & Safety Thresholds**
   - User-configurable threshold sliders for severe heat ($$T_{\max}$$), high wind gusts, torrential precipitation, extreme UV index, and poor air quality.
   - In-app notification bell counter and audit log with acknowledgment tracking.

10. **Local AI Operational Assistant**
    - Local-first, provider-independent deterministic reasoning engine.
    - Answers mission-critical questions with verified citations and grounded numbers.

---

## 🛠 Technology Stack

### Frontend
- **React 19 & TypeScript**: Component-based modern frontend.
- **Vite 8**: Sub-second Hot Module Replacement and production bundling.
- **Tailwind CSS v4 & @tailwindcss/vite**: High-speed utility styling.
- **Recharts**: Data visualization suite for areas, lines, bars, and radar polygons.
- **Leaflet**: Geospatial mapping engine.
- **Lucide React**: Clean icons.

### Backend
- **Python 3.14+**: Modern typed asynchronous Python.
- **FastAPI**: High-performance RESTful API gateway with automated OpenAPI documentation.
- **Pydantic V2**: Request validation and response serialization.
- **SQLAlchemy & SQLite**: Local-first persistence in `data/meteo.db`.
- **Pandas & NumPy**: Statistical climate anomaly calculations.
- **ReportLab**: Vector PDF dossier generation.
- **OpenPyXL**: Spreadsheet generation.
- **Httpx**: Asynchronous HTTP client with retry and timeout management.
- **Pytest**: Integration and unit test suite.

---

## ⚡ Quick Start & Launch Instructions

### Prerequisites
- Python 3.10+ (tested on Python 3.14)
- Node.js 18+ (tested on Node.js 20)
- npm 9+

### Option A — One-Click Windows Launch
Double-click `start.bat` in the project root:
```bat
start.bat
```
Or run the PowerShell launcher:
```powershell
.\scripts\start.ps1
```

### Option B — Manual Command-Line Startup

#### 1. Backend Server
```powershell
cd backend
# Activate virtual environment
.\venv\Scripts\Activate.ps1
# Run FastAPI with Uvicorn
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
- Backend API will be available at: **http://127.0.0.1:8000**
- Interactive Swagger API docs: **http://127.0.0.1:8000/docs**

#### 2. Frontend Application
```powershell
cd frontend
# Install dependencies (already installed)
npm install
# Start Vite development server
npm run dev
```
- Frontend application will be available at: **http://localhost:5173**

---

## 🧪 Automated Test Verification

All 11 backend integration and report generation tests pass:
```powershell
cd backend
.\venv\Scripts\python.exe -m pytest tests -v
```

Test Results:
- `test_healthcheck`: PASSED
- `test_locations_saved`: PASSED
- `test_layers_config`: PASSED
- `test_alert_configs`: PASSED
- `test_assistant_query`: PASSED
- `test_monthly_climate`: PASSED
- `test_climate_fingerprint`: PASSED
- `test_compare_cities`: PASSED
- `test_generate_csv_report`: PASSED
- `test_generate_pdf_report`: PASSED
- `test_generate_excel_report`: PASSED

---

## 📡 API Contract Overview

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/v1/locations/search` | `GET` | Global geocoding search for stations and cities |
| `/api/v1/locations/saved` | `GET/POST` | Manage user favorite stations |
| `/api/v1/weather/overview` | `GET` | Current conditions, hourly (48h), daily (10d), AQI, active alerts |
| `/api/v1/weather/playback` | `GET` | 24-frame hourly time scrubber frames |
| `/api/v1/weather/history` | `GET` | Historical weather archive queries |
| `/api/v1/layers/config` | `GET` | Spatial weather layers, legends, opacity, radar feed |
| `/api/v1/climate/monthly` | `GET` | Monthly climate evaluation vs WMO 1991-2020 normal |
| `/api/v1/climate/fingerprint`| `GET` | 6-axis bioclimatic radar profile & annual cycle |
| `/api/v1/compare/cities` | `POST` | Multi-city side-by-side delta comparison |
| `/api/v1/reports/generate` | `POST` | Generate real PDF, Excel, or CSV report |
| `/api/v1/reports/download/{f}`| `GET` | Direct file download of generated report |
| `/api/v1/alerts` | `GET/POST` | List and acknowledge in-app alerts |
| `/api/v1/alerts/configs` | `GET/PUT` | Read and update safety threshold values |
| `/api/v1/assistant/query` | `POST` | Deterministic data-grounded AI weather assistant |

---

## 🔒 Security & Data Integrity
- **No Hardcoded API Keys**: Default configurations use open, free, high-performance public APIs (Open-Meteo, RainViewer, Copernicus CAMS).
- **Sanitized File Paths**: Safe path sanitization prevents directory traversal during report generation and download.
- **Local SQLite DB**: User configuration, saved cities, and report catalogs stay entirely on your local machine in `data/meteo.db`.
- **CORS Configured**: Strict origin headers configured for development and local testing.
# WeatherApp_UptoSkills
