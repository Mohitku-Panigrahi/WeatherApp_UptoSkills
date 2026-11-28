# METEO INTELLIGENCE — SYSTEM ARCHITECTURE SPECIFICATION

```
                            ┌──────────────────────────────────┐
                            │    METEO INTELLIGENCE CLIENT     │
                            │   React 19 + TypeScript + Vite   │
                            │   Tailwind CSS + Recharts + GIS  │
                            └────────────────┬─────────────────┘
                                             │ HTTP / REST
                                             ▼
                            ┌──────────────────────────────────┐
                            │       FASTAPI API GATEWAY        │
                            │     Pydantic V2 / CORS / Router   │
                            └────┬───────────┬────────────┬────┘
                                 │           │            │
                 ┌───────────────┘           │            └───────────────┐
                 ▼                           ▼                            ▼
      ┌────────────────────┐     ┌──────────────────────┐     ┌──────────────────────┐
      │ PROVIDER ADAPTER   │     │  ANALYTICS ENGINE    │     │   REPORT SYNTHESIS   │
      │ Open-Meteo Core    │     │  • Climate Anomalies │     │   • ReportLab PDF    │
      │ ECMWF ERA5 Rean.   │     │  • WMO Baseline Norm │     │   • OpenPyXL Excel   │
      │ Copernicus CAMS    │     │  • Bioclimatic Radar │     │   • Pandas RFC CSV   │
      │ RainViewer Radar   │     │  • Predictive Trends │     │                      │
      └──────────┬─────────┘     └───────────┬──────────┘     └───────────┬──────────┘
                 │                           │                            │
                 └───────────────────┬───────┴────────────────────────────┘
                                     ▼
                      ┌──────────────────────────────┐
                      │    LOCAL SQLITE ENGINE       │
                      │  SQLAlchemy ORM (meteo.db)   │
                      │  • Saved Stations / Cache    │
                      │  • Threshold Configurations  │
                      │  • In-App Alerts Audit Log   │
                      │  • Report Registry Vault     │
                      └──────────────────────────────┘
```

## 1. Core Principles
- **Predictability & Verifiability**: No fabricated satellite scans or simulated radar data. Genuine models (ECMWF, GFS, ICON, ERA5 reanalysis, RainViewer) only.
- **Explainable Statistical Engine**: Every anomaly uses standard World Meteorological Organization (WMO) 30-year climatological normal baselines.
- **Local-First Architecture**: Runs locally on Windows 11 with 16 GB RAM with low memory footprint and zero mandatory paid API keys.
- **Command-Center Aesthetic**: Precision dark-mode interface inspired by advanced meteorological consoles.

## 2. Modules
1. **Dashboard**: Integrated GIS map, floating real-time radar layer toggles, active storm warning card, 6 circular telemetry gauges, 24-hour timeline scrubber, and 10-day forecast envelope.
2. **Interactive Map**: Full GIS Leaflet workspace with Dark Matter tiles and RainViewer radar layers.
3. **Radar & Layers**: Spatial layer studio with opacity controls, color legends, and meteorological attribution.
4. **Forecast Analytics**: Recharts multi-metric analytical graphs with time horizons (24h, 48h, 7d) and data-grounded summaries.
5. **Historical Weather**: Deep archival analysis with 7d, 30d, 90d, 12m presets.
6. **Climate Intelligence**: Dynamic anomaly calculations ($$\Delta T$$, $$\Delta P\%$$), rainy day counts, and natural language explanations.
7. **Climate Fingerprint**: 6-axis bioclimatic radar chart and 12-month rhythm profiling.
8. **City Comparison**: Multi-station cross-comparison with delta analytics (warmer/colder, wind deltas).
9. **Reports Studio**: Production of real PDF dossiers via ReportLab, XLSX workbooks via OpenPyXL, and CSV files via Pandas.
10. **Alerts & Ops**: Safety trigger rules (temperature, wind, rain, UV, AQI) and synoptic log.
11. **AI Weather Assistant**: Deterministic local meteorological intelligence answering operational queries with verifiable citations.
12. **Settings**: Unit preference management, SQLite status, and provider telemetry.
