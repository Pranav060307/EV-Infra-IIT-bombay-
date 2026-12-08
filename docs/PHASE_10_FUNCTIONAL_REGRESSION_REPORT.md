# ChargeAtlas India — Phase 10 Functional Regression Report

**Project:** ChargeAtlas India  
**Verification Date:** 2026-12-08  
**Runtime Scope Audited:** Backend FastAPI/SQLite/Spatial Engines (`pytest`) + Production Built Frontend (`vite build` + Headless Chrome DevTools Static Edge Simulation)

---

## 1. Backend Automated Regression Suite

Backend spatial, forecasting, MCDA/MCLP recommender, security, and ingestion pipeline tests were executed directly via the project `.venv` Python environment:

| Test Suite | Execution Mode | Tests | Result | Duration |
|---|---|---|---|---|
| `backend/tests/test_forecasting_engine.py` | Sandboxed | 5 | **5 PASSED** | Included below |
| `backend/tests/test_gis_engine.py` | Sandboxed | 9 | **9 PASSED** | Included below |
| `backend/tests/test_gis_spatial_engine.py` | Sandboxed | 9 | **9 PASSED** | Included below |
| `backend/tests/test_site_recommender.py` | Sandboxed | 8 | **8 PASSED** | Combined `10.32s` |
| `backend/tests/test_security_and_auth.py` | Unsandboxed* | 5 | **5 PASSED** | Included below |
| `backend/tests/test_data_pipeline.py` | Unsandboxed* | 9 | **9 PASSED** | Combined `3.97s` |
| **Total Backend Regression** | **Python 3.15.1 / pytest 9.2.0** | **45** | **45 / 45 PASSED** | **14.29s** |

*\*Note: `test_security_and_auth.py` and `test_data_pipeline.py` invoke FastAPI `TestClient`/`anyio` loopback socket pairs which require host loopback outside sandbox network isolation. Zero backend source files were altered during Phase 10.*

---

## 2. Production Frontend Build Verification

Executed `npm --prefix frontend run build` (`vite v5.4.21`) after all responsive, MapLibre, and theme fixes:
- **Outcome:** Exit code `0`, **`2,383` modules transformed**, built in **`9.41s`**, **zero errors / zero warnings**.
- **Output Size Verification:**
  - `dist/index.html`: `1.36 kB` (`0.73 kB` gzip)
  - `dist/assets/index-en7lwQmL.css`: `105.26 kB` (`16.76 kB` gzip)
  - `dist/assets/index-CXnAN1Ah.js` (Entry Shell): `140.85 kB` (`47.53 kB` gzip)
  - `dist/assets/react-vendor-BcOLXitg.js`: `179.12 kB` (`58.84 kB` gzip)
  - `dist/assets/charts-Dox22Kyy.js`: `435.14 kB` (`115.45 kB` gzip)
  - `dist/assets/maplibre-CxYwocch.js`: `801.65 kB` (`217.61 kB` gzip)
  - Route page chunks: `3.29 kB` (`NotFoundPage`) to `30.72 kB` (`DataManagementPage`)

---

## 3. End-to-End Live Browser Regression (Static Edge CDN Mode)

Tested `frontend/dist` behind a Node SPA static server mimicking exact `vercel.json` routing rules (`ev-infra-preview.test` mapped to `127.0.0.1` via Chrome `--host-resolver-rules` so `isStaticRuntime = true` activates just as on Vercel Edge CDN) using headless Chrome DevTools Protocol:

### 3.1 Route Load, Rendering & Error Telemetry (`13 / 13 PASS`)

| Route | View Title Observed (`h1`/`h2`) | Map Canvas / Chart Verified | Uncaught Console / JS Errors | HTTP 404 / Failed Requests | `NaN` / `undefined` / `£` | Result |
|---|---|---|---|---|---|---|
| `/` | Executive Infrastructure Overview | 8 Recharts SVGs | 0 | 0 | None | **PASS** |
| `/national-map` | National & Regional EV Infrastructure Map | MapLibre GL `<canvas>` | 0 | 0 | None | **PASS** |
| `/maharashtra` | Maharashtra District Charging Gap Analysis | MapLibre GL `<canvas>` | 0 | 0 | None | **PASS** |
| `/districts/Pune` | Pune District Infrastructure Profile | MapLibre GL `<canvas>` | 0 | 0 | None | **PASS** |
| `/pune-grid` | Pune Urban 1 km × 1 km Micro-Grid Analysis | MapLibre GL `<canvas>` | 0 | 0 | None | **PASS** |
| `/samruddhi-corridor` | Samruddhi Mahamarg Corridor Audit | MapLibre GL `<canvas>` | 0 | 0 | None | **PASS** |
| `/forecasting` | EV Demand & Capacity Forecasting | Recharts SVG | 0 | 0 | None | **PASS** |
| `/site-recommendations` | Smart Charging Site Recommendation & MCLP Engine | MapLibre GL `<canvas>` | 0 | 0 | None | **PASS** |
| `/route-planner` | Highway EV Trip, Elevation & Charging Simulator | Recharts SVG | 0 | 0 | None | **PASS** |
| `/grid-and-clean-energy` | Grid Impact, Clean Energy & Station Queueing Modeler | Analytical KPIs & Controls | 0 | 0 | None | **PASS** |
| `/data-management` | Data Pipeline & Authenticity Governance | Trust Table + Audit Cards | 0 | 0 | None | **PASS** |
| `/methodology` | Technical Methodology, Geodesy & Statutory Specifications | Equation & Spec Tables | 0 | 0 | None | **PASS** |
| `/non-existent-route-verify` | Module or Extent Not Found | Clean 404 Recovery Card | 0 | 0 | None | **PASS** |

*Note on third-party map tiles: Offline headless runs block external OpenStreetMap/Esri tile CDNs; MapLibre fallback vector boundary, grid, buffer, corridor, and station overlay GeoJSONs all rendered reliably via `<canvas>` without application errors.*

---

### 3.2 Interactive Controls & Data Integrity Matrix

| Subsystem Tested | Action Executed | Observed Verified Outcome | Result |
|---|---|---|---|
| **Forecasting Engine (Static)** | Switched horizon `2027` → `2030` and scenario → `Aggressive` | Forecast trajectories & KPI values updated cleanly (`forecastingUpdated: true`), zero `NaN` | **PASS** |
| **Site Recommendations Engine** | Switched `Sensitivity`, `MCLP`, and `Policy Scenarios` tabs | All 3 tabs rendered valid scoring matrices without runtime errors (`sensitivity_classification` TypeError eliminated) | **PASS** |
| **Clean Energy & Queueing** | Cycled tabs `0`–`3` (`Erlang-C`, `Solar+BESS`, `V2G`, `Freight MCS`) | All 4 tabs populated numeric metrics, zero `undefined`, zero `£` currency defects | **PASS** |
| **Data Management Trust Modal** | Clicked row `DS-VAHAN-MH` → pressed `Escape` | `[role="dialog"]` metadata modal opened and closed cleanly (`modalOpened: true`, `modalClosed: true`) | **PASS** |
| **Pipeline Fixture Toggle** | Checked default vs unfiltered row count | Default shows **3** core imports; toggling shows **94** total batches (`3` core + `91` historical pytest rows) | **PASS** |
| **CSV Schema Templates** | Direct GET request to all 4 `/data/templates/*.csv` paths | All 4 templates returned `HTTP 200` | **PASS** |
| **Theme Switcher** | Clicked `button[aria-label="Toggle visual theme"]` | `document.documentElement.classList.contains('dark')` toggled cleanly to `true` and reverted to `light` | **PASS** |
| **Jury Presentation & Dossier** | Triggered `Jury Tour` + `Dossier` modal from header | `PresentationBar` visible; `ExecutiveDossierModal` opened cleanly and closed via `Escape` | **PASS** |
| **Mobile Off-Canvas Drawer** | Clicked `button[aria-label="Toggle navigation menu"]` at `390x844` | `<aside>` drawer translated onto viewport cleanly (`left >= 0`, `mobileDrawerOpened: true`) | **PASS** |

---

## 4. Known Runtime Scope Boundaries

- Live CSV/XLSX dataset file upload (`POST /api/v1/datasets/upload`), validation execution, and SQLite import persistence remain strictly scoped to environments connected to the local or hosted FastAPI service (`http://127.0.0.1:8000`). On Vercel Static Edge CDN deployments, the Ingestion Pipeline tab accurately displays `Static Edge Archive Mode (Read-Only)` while allowing template downloads and pre-audited batch inspection.
