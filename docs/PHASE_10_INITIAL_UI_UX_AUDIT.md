# ChargeAtlas India — Phase 10 Initial UI/UX & Platform Audit

**Audit Date:** 2026-12-08  
**Project:** ChargeAtlas India — National EV Infrastructure Intelligence & Planning Platform  
**Competition:** IIT Bombay Techfest 2026–27 (EV Infrastructure Map India Challenge)  
**Baseline Git Commit Verified:** `f83df29` (tag `v1.0.0-phase9-baseline` present; local uncommitted edits in `docs/IIT_BOMBAY_TECHFEST_PITCH_SCRIPT.md`, `docs/TECHFEST_JURY_QA_MASTER_GUIDE.md`, and untracked `ChargeAtlas_India_Complete_Chat_History.pdf` left untouched)

---

## 1. Repository & Stack Inventory

- **Frontend (`frontend/`):** React `18.3.1`, Vite `5.2.8` (`5.4.21` installed), React Router `7.18.5`, Tailwind CSS `3.4.3`, MapLibre GL `4.1.1`, Recharts `2.12.3`, Lucide React `0.363.0`, Axios `1.6.8`.
- **Backend (`backend/`):** FastAPI `0.162.0`, Uvicorn `0.54.0`, SQLAlchemy `2.1.6` + GeoAlchemy2 `0.20.0`, GeoPandas `1.2.0`, Shapely `2.2.0`, PyProj `3.8.0`, Pandas `3.1.0`, NumPy `2.5.4`, SciPy `1.18.1`, Pytest `9.2.0` on Python `3.15.1`. Active local dev engine: SQLite (`chargeatlas_dev.db`); production Docker/PostGIS supported (`docker-compose.yml`).
- **Static Edge Deployment (`vercel.json` / `frontend/vercel.json`):** No Python serverless adapter (`/api/` serverless dir absent). Deployed as Vite SPA with 34 Vercel Edge rewrites mapping `/api/v1/*` GET calls directly to 22 precomputed static JSON assets under `frontend/public/data/*.json`, backed by request/response interceptors and client-side fallbacks in `frontend/src/services/api.js`.

---

## 2. Baseline Build & Test Execution Results

Executed cleanly prior to any Phase 10 code changes:

1. **Backend Test Suite (`.venv\Scripts\python.exe -m pytest`):**
   - `test_forecasting_engine.py`, `test_gis_engine.py`, `test_gis_spatial_engine.py`, `test_site_recommender.py` (sandboxed): **31 / 31 PASSED** in `3.89s`.
   - `test_security_and_auth.py` (`BypassSandbox: true` required on Windows because `TestClient`/`anyio` initializes loopback socketpair): **5 / 5 PASSED** in `3.77s`.
   - `test_data_pipeline.py` (`BypassSandbox: true` for `TestClient` loopback): **9 / 9 PASSED** in `4.05s`.
   - **Total Backend Baseline:** **45 / 45 PASSED (100%)**.
2. **Frontend Production Build (`npm --prefix frontend run build`):**
   - **Exit Code:** `0` (`vite v5.4.21`, `2,376 modules transformed`, built in `1m 14s`).
   - **Bundle Metrics:**
     - `dist/index.html`: `1.19 kB` (gzip `0.67 kB`)
     - `dist/assets/index-_-igZEkd.css`: `109.81 kB` (gzip `17.35 kB`)
     - `dist/assets/index-DV4SGjcl.js`: **`1,880.80 kB` (gzip `505.12 kB`)** — triggers Vite `> 500 kB` monolithic bundle warning.

---

## 3. Existing Design Problems

1. **Dual Inconsistent Visual Systems (Split Identity):**
   - Newer editorial components (`Navbar`, `Sidebar`, `OverviewPage`, `SamruddhiPage`, `HighwayRouteSimulatorPage`, `GridAndCleanEnergyPage`) use dark `navy-900/950/850` (`#172B3A`/`#0d1821`/`#1c3447`) and muted `accent-*` tokens (`#3F7775`, `#52765B`, `#C18A42`, `#B65D55`).
   - Legacy components/tabs (`Footer`, `ErrorBoundary`, `NotFoundPage`, `MethodologyPage`, `DataManagementPage` body, `ForecastingPage` tabs 2–3, `DistrictDetailPage` bottom half, `MaharashtraPage` Weight Tuner, `SiteRecommendationsPage` cards, `PuneAnalysisPage` isochrone cards) still mix raw Tailwind `slate-950/900/800` with bright neon `emerald-400/500`, `cyan-400`, `purple-400`, `rose-400` and ad-hoc hex colors (`#0ea5e9`, `#ef4444`, `#86af8f`, `#5fa3a0`).
   - Undefined Tailwind classes appear in templates (`navy-750` in `SamruddhiPage.jsx:577`, `slate-850` in `DataManagementPage.jsx:806`).
2. **Broken Light Theme & Dark-First Bias:**
   - Default theme in `ThemeContext.jsx` is `'dark'`, whereas public-sector planning portals and GIS inspection tables benefit from a high-legibility light-first workspace (`#F3F5F7` canvas, `#FFFFFF` panels, `#142D4E` Primary Navy header/navigation, `#245A83` Government Blue actions, `#DCE3EA` crisp borders, `#E5A13A` restrained Saffron highlights, `#13836B` India Green verified status).
   - `frontend/src/index.css` implements `html.light` via fragile `!important` class overrides: `html.light .text-white { color: #172B3A !important; }` turns button text dark navy inside colored buttons (`bg-accent-teal text-white`, `bg-accent-red text-white`), opacity variants (`bg-navy-950/60`, `bg-navy-900/60`, `border-navy-800`) are completely missed, and translucent dark-mode badges (`bg-emerald-950/20 text-emerald-300`, `text-amber-300`) become illegible on light cards.
3. **Typography, Hierarchy & KPI Consistency:**
   - `MetricCard.jsx` is only used on `OverviewPage`; 11 other pages inline custom KPI boxes without uniform typography scale, unit tags, scope labels, or calculation/source tags.
   - `index.html` loads `maplibre-gl.css` twice (once via `<link>` to `unpkg.com` and once bundled in `src/index.css`), plus hardcoded neon `selection:bg-emerald-500`.
4. **Overstated / Imprecise Authority Labels:**
   - `DataStatusBadge.jsx` hardcodes `"AUTHENTIC GOVT DATA"` and `qualityScore={98}` globally in `Navbar.jsx`, even when viewing scenario runs or forecasts.
   - `Footer.jsx` hardcodes `"PostGIS + FastAPI Active"` even when connected to SQLite Dev or running in Vercel static Edge JSON mode.
   - `ExecutiveDossierModal.jsx`, `JuryPitchModal.jsx`, `NationalMapPage.jsx`, `HighwayRouteSimulatorPage.jsx`, and `GridAndCleanEnergyPage.jsx` cite conflicting MoP clause numbers (`Clause 3.1(a/b)` vs actual `Clause 11(1)(a/b)` & `12(7)`).

---

## 4. Existing Functional Problems & Broken Links

### Critical Runtime & Navigation Defects
1. **Runtime Crash on Site Recommendations Sensitivity Tab (`SiteRecommendationsPage.jsx:1054-1060`):**  
   Reads `row.sensitivity_classification.replace(/_/g, ' ')`, while `recommendations_sensitivity.json` returns `stability_classification`. Clicking the *Sensitivity* tab immediately throws a `TypeError` and trips `ErrorBoundary`.
2. **Dead District Audit Link (`NationalMapPage.jsx:551`):**  
   `"Open Full District Audit"` navigates to `/maharashtra-districts`, which has no matching `<Route>` and drops into `NotFoundPage`.
3. **Missing CSV Template Files (`DataManagementPage.jsx:59-64, 871`):**  
   Download links point to `/data/templates/*.csv`, but `frontend/public/data/templates/` does not exist (templates only exist in `d:\EV Infra\data\templates\`).
4. **Sidebar Active-State Mismatch (`Sidebar.jsx:59-65`):**  
   Alias routes (`/pune`, `/samruddhi`, `/simulator`, `/recommendations`, `/clean-energy`) render properly but fail to highlight the active item in the sidebar.

### Map Component (`MapLibreMap.jsx`) & GIS Workspace Bugs
5. **Post-Mount Camera Prop Ignored (`MapLibreMap.jsx:163-164`):**  
   `center` and `zoom` are read only at mount. View toggles (`NationalMapPage` India/Maharashtra, `SamruddhiPage` Reset Extent/Interchange focus, `SiteRecommendationsPage` Scope/Row focus) do not move the map.
6. **Stale Click Handler Closure (`MapLibreMap.jsx:193-237`):**  
   `map.on('click', ...)` captures initial props at mount, so `NationalMapPage` polygon selection sees `districtData === null` after async load and fails to open district insights.
7. **Basemap Switch Resets Viewport (`MapLibreMap.jsx:434`):**  
   `activeProviderKey` triggers the boundary `useEffect`, unexpectedly re-running `fitBounds` on basemap changes.
8. **Custom Marker Color Ignored & Parent Unnotified (`MapLibreMap.jsx:567-576`):**  
   `unclustered-point` colors strictly by `status` (`OPERATIONAL` green) rather than marker `color`, causing MCDA priority/selected MCLP markers on `SiteRecommendationsPage` and corridors to render uniformly green, and clicking a point never updates parent page inspectors.
9. **Wrong `layerConfig` Shape (`DistrictDetailPage.jsx:462-469`):**  
   Passes single flat object `{ id, type, paint }` instead of `{ fill, line }`, falling back to default cyan `#0ea5e9`.
10. **Basemap Attribution & Glyph Dependency (`NationalMapPage.jsx:464`, `MapLibreMap.jsx:75`):**  
    Text labels cite `CartoDB Dark Matter` while rendering ESRI Dark Gray; cluster labels rely on external `demotiles.maplibre.org` PBF glyphs and `ESRI` defaults to dark canvas rather than a government-grade light cartographic map (`#E9EEF2` tint / clean OSM / Positron-style raster tiles).

### Analytical, Static-Mode & Modal Schema Bugs
11. **Forecasting Frozen in Static/Vercel Mode (`ForecastingPage.jsx`, `api.js`):**  
    Static rewrite/fallback always serves `2027 BASE` (`1,854,582` EVs) regardless of `2030` horizon, `CONSERVATIVE/AGGRESSIVE/CUSTOM` CAGR slider, creating frozen KPI cards and a discontinuous trajectory drop in 2030.
12. **Client CGI Weight Rescoring Field Mismatch (`api.js:304-312`):**  
    Looks for `spatial_norm`, `per_capita_norm`, `policy_norm` instead of `gap_spatial_score`, `gap_per_capita_score`, `gap_policy_score`, silently falling back to hardcoded `0.6 / 0.5 / 0.7` during static weight tuning.
13. **MCLP Static Solver Fallback (`api.js:520-546`):**  
    Slices top `p` candidates without spatial radius (`service_radius_km`) deduplication or population/demand coverage computation.
14. **Pune Micro-Grid Field Mismatch (`PuneAnalysisPage.jsx:173-175, 526-540`):**  
    Reads `road_distance_est_m`, `peak_travel_time_min`, `offpeak_travel_time_min` instead of JSON keys `road_distance_estimate_km`, `road_travel_time_peak_min`, `road_travel_time_offpeak_min`.
15. **Samruddhi Segment Field & Error Rendering (`SamruddhiPage.jsx:485-488`):**  
    Inspector checks missing `has_240kw` instead of `heavy_duty_fast_charging_compliance`; page sets `error` state without rendering an error view.
16. **Highway Simulator Arriving SoC Bug (`simulationEngine.js:338, 346` & `HighwayRouteSimulatorPage.jsx:130, 502`):**  
    Assigns `currentSoc = targetChargeSocPct` before logging `arrivingSocPct`, causing every charging stop to display `80%`; displays Samruddhi zero-mainline / 18-min exit warnings even on Mumbai–Pune and Pune–Nashik corridors.
17. **Clean Energy Currency & Corridor Bug (`GridAndCleanEnergyPage.jsx:85, 396`):**  
    Renders GBP `&pound;` instead of `₹` (`&#8377;`) on HT Commercial Tariff; hardcodes `corridorLengthKm: 701.0` even when `NH-48 (380 km)` is selected. `calculateSolarCanopyBESS` hardcodes LCOE `3.45` (`cleanEnergyEngine.js:185`).
18. **Executive Dossier Schema Failures (`ExecutiveDossierModal.jsx`):**  
    Reads `district_name`/`name` and `composite_gap_index` instead of `district` and `cgi_score`; dropdown renders `" District"` and falls back to mock index `0.45 / 1.00` + hardcoded `CAI-CAN-01..03`.
19. **Jury Pitch Modal Issues (`JuryPitchModal.jsx`):**  
    Quotes unaligned metrics (`68.4% CGI`, `0.89`, `0.34`) instead of verified `district_analysis.json` scale (`98.2` / `0–100`), omits advertised keyboard (`Arrow` / `Esc`) listeners, and acts only as a static overlay modal instead of a guided live presentation workflow.
20. **Data Management Static Mode Issues (`DataManagementPage.jsx`, `datasets_list.json`):**  
    Clicking Preview (`Eye`) on `IMPORTED` datasets in static mode falsely claims validation has not run because `datasets_list.json` omits `quality_report` & `preview_data`. Also `datasets_list.json` includes 91 pytest upload records alongside 3 core authentic imports.
21. **Minor Unwired UI Controls / Unused Data:**
    - `OverviewPage.jsx`: `policyData` unused; Top 6 Districts chart omits `Chargers` bars; several stats hardcoded.
    - `SiteRecommendationsPage.jsx`: `substations` fetched cleanly from `substations.json` (13 MSEDCL substations) but never plotted on the map; `electrical_feasibility_status` read at top level instead of nested `nearby_infrastructure`; `56.5%` robustness stat hardcoded; `selectedCategory` state unused; GeoNames vs Mumbai City station matching (`Mumbai Suburban` tags both Mumbai stations, leaving `Mumbai City` empty in UI without explicit boundary note).
    - `Navbar.jsx`: Search dropdown lacks click-outside/Escape handler.

---

## 5. Data Provenance & Honesty Classification Audit

Every indicator rendered across ChargeAtlas India falls into one of six strict Phase 10 classifications (to be surfaced directly in the UI with clear visual badges):

| Classification | Datasets / Outputs Included | Important Integrity Disclaimers |
|---|---|---|
| **OFFICIAL SOURCE DATA** | `maharashtra_districts.geojson` (35 polygons, Survey of India / Census 2011), `pune_urban_boundary.geojson`, `samruddhi_mahamarg_alignment.geojson` (`701 km` statutory scope), `samruddhi_interchanges.json` (17 nodes), `mop_charging_guidelines_2024.json` (MoP Ref `No. 12/2/2018-EV (Pt.IV)`, 17 Sept 2024), Census 2011 district population (`maharashtra_district_population.csv`) | `maharashtra_districts.geojson` contains 35 polygons (Mumbai merged), while tabular data holds 36 districts (Mumbai City + Mumbai Suburban). Must NOT claim 36 district polygons. |
| **OBSERVED DATA** | MoRTH VAHAN 4 EV census (`vahan_maharashtra_ev_registrations.csv`: `886,752` cumulative EVs across 36 districts; `2021–2024` baseline milestones), BEE EV Yatra (`maharashtra_verified_charging_stations.json`: `25` public stations, `96` points) | VAHAN is marked `PARTIALLY VERIFIED AUTHENTIC` (manual portal extraction; RTO-level aggregation, no GPS points). BEE stations capture public hubs only (excludes private/captive fleets). In `NationalMapPage`, `NATIONAL_STATE_HUBS` are state-level compiled counts (label explicitly with provenance). |
| **CALCULATED METRICS** | Point-in-polygon joins, EV-to-charger ratios, `24` zero-charger districts, WGS-84 ellipsoidal corridor length (`644.3 km`), `33` 20-km corridor segments, `7` 100-km blocks, `607` Pune `1 km²` UTM 43N fishnet cells (`1.65%` direct, `4.94%` <=1km, `95.06%` unserved), multi-level `1–20 km` accessibility buffers, MoP Sept 2024 compliance metrics (`policy_engine.py`) | Deterministic arithmetic / spatial derivations from observed records; directional carriageway access on Samruddhi remains `UNVERIFIED`. Connector breakdowns at station detail are estimated from total hub kW / points. |
| **MODELLED / FORECAST VALUES** | Charging Gap Index (`CGI` composite weighted scores), Pune road circuity (`1.32x`) & peak/off-peak travel times, OLS Exponential/Linear & Parametric CAGR fleet/demand projections (`2027`/`2030`, NITI Aayog/CEA parameters, 80%/95% bands), client-side physics elevation/SoC simulator (`simulationEngine.js`), Erlang-C queueing / Solar+BESS / V2G / Freight MCS models (`cleanEnergyEngine.js`) | Forecasting engine in code uses parametric CAGR and OLS exponential/linear fits over 4 annual points (`2021–2024`) — UI must NEVER falsely claim SARIMA/monthly series. Client simulators use analytical physics/queuing equations. |
| **HYPOTHETICAL SCENARIOS** | Growth rate scenarios (`CONSERVATIVE` 18%, `BASE` 28%, `AGGRESSIVE` 38%, `CUSTOM`), MCLP deployment rollout packages (`+5` / `+10` / `+20` hubs), MCDA weight sensitivity profiles (`Balanced`, `Highway Priority`, `Grid Priority`), synthetic data sandbox toggle (disabled) | Explicitly tagged `SCENARIO` to aid capital planning without implying committed government expenditure. |
| **PRELIMINARY SUITABILITY ANALYSIS** | `23` MCDA/MCLP candidate charging parcels (`candidate_charging_sites.json`), `13` mapped substations (`substations.json`), grid proximity & land suitability notes | Live DisCom feeder MVA headroom (`DS-GRID-01`) is access-restricted; all candidates require formal MSEDCL/MSETCL electrical feasibility, land lease, and ROW approvals. |

*(Additional audit finding: `forecasting_models.json` `formula` text references `81,782` fitted $N_0$ while `forecasting_baseline.json` lists `2021 = 78,500`; and `datasets.py` `trust_register` contains legacy Phase 1 figures such as `484,305` and obsolete MoP norms — Phase 10 UI provenance components and `trust_register` reconciliation should align clearly with active verified datasets without breaking existing pytest assertions.)*

---

## 6. Responsive & Performance Audit

1. **Bundle Size & Code Splitting:** All 12 routes + `MapLibreMap` + `Recharts` load eagerly in `App.jsx` -> `1,880.80 kB` (`505.12 kB` gzip) initial JS payload.
2. **Responsive Breakpoints (`1920x1080` down to `360x800`):**
   - `Sidebar.jsx` fixed `w-64` consumes 25% of `1024x768` width without a desktop collapse rail option.
   - `Footer.jsx` fixed `h-10` with non-wrapping flex items overflows or clips on `360x800` and `390x844`.
   - Map panels use rigid `h-[480px]` / `h-[540px]` heights, pushing inspectors off-screen on `1366x768` laptops and `360x800` phones.
   - Wide audit tables (`MaharashtraPage`, `DistrictDetailPage`, `SamruddhiPage`, `SiteRecommendationsPage`, `DataManagementPage`) need consistent horizontal scroll wrappers (`overflow-x-auto`) and compact padding on small viewports.
   - Missing `min-w-0` on grid/flex children risks Recharts `ResponsiveContainer` clipping or horizontal overflow.

---

## 7. Components Redesign vs. Preserve Boundary

| Scope | Files / Modules | Strategy |
|---|---|---|
| **Preserve Internally (Contracts, Math & Tests)** | `backend/app/models/*`, `backend/app/services/{gis,gap_engine,policy_engine,forecasting,recommender}.py`, `backend/app/api/v1/endpoints/*` response contracts, `backend/tests/*`, `vercel.json` rewrites | Maintain 100% API compatibility and keep all 45 backend tests green. Only fix clean template static hosting (`frontend/public/data/templates/`) and non-breaking parity. |
| **Fix Analytical Engines (Pure Bug Fixes)** | `frontend/src/services/{api.js,simulationEngine.js,cleanEnergyEngine.js}` | Port deterministic CAGR/Demand scaling & MCLP coverage math to static fallbacks; fix `gap_*_score` keys in `api.js`; fix `arrivingSocPct` & LCOE math in physics/clean-energy engines. |
| **Redesign & Standardize (Design System + Shell + Shared UI)** | `frontend/index.html`, `index.css`, `tailwind.config.js`, `ThemeContext.jsx`, `App.jsx`, `Navbar.jsx`, `Sidebar.jsx`, `Footer.jsx`, `MetricCard.jsx`, `DataStatusBadge.jsx`, `ErrorBoundary.jsx`, + new shared UI primitives (`PageHeader`, `ProvenanceBadge`, `StatusStates`) | Implement exact Phase 10 Government-Grade palette (`#142D4E`..`#E9EEF2`), semantic CSS variables supporting polished Light-Default + Dark modes without `!important` hacks, collapsible sidebar, compact header, responsive footer. |
| **Redesign & Fix All Functional Defects** | `MapLibreMap.jsx`, `JuryPitchModal.jsx`, `ExecutiveDossierModal.jsx`, all 13 pages under `frontend/src/pages/` | Fix all 21 functional/schema/map/crash issues listed in Section 4, elevate cartographic workspace (light govt basemap, toolbar, search, layer manager, crisp inspector), add provenance badges to every metric/card, and deliver an interactive live-module 5-minute jury tour. |

---

## 8. Recommended Sequenced Implementation Plan

1. **Design Tokens & Theme System:** Configure exact CSS variables & Tailwind tokens (`#142D4E` Primary Navy, `#1D4267` Secondary Navy, `#245A83` Govt Blue, `#3278A8` Interactive Blue, `#E5A13A` India Saffron, `#13836B` India Green, `#F3F5F7` canvas, `#FFFFFF` surface, `#DCE3EA` border, `#182635` primary text, `#647486` secondary, `#8996A5` muted, `#E9EEF2` map canvas) + clean light default + dark mode support; write `docs/PHASE_10_DESIGN_SYSTEM.md`.
2. **Core Layout Shell & Shared UI Primitives:** Redesign `Navbar`, collapsible `Sidebar` + mobile drawer, `Footer`, `ErrorBoundary`, standardized KPI `MetricCard`, `ProvenanceBadge`, `PageHeader`, `LoadingSkeleton` / `ErrorState` / `EmptyState`.
3. **Service & Analytical Bug Fixes + Static Data Parity:** Fix `api.js` (dynamic forecasting in static mode, CGI normalized field mapping, radius-aware MCLP greedy fallback), `simulationEngine.js`, `cleanEnergyEngine.js`, copy CSV templates to `frontend/public/data/templates/`.
4. **Geospatial Map Workspace (`MapLibreMap.jsx`):** Fix reactive camera (`center`/`zoom`/`bounds`), fresh click/marker callbacks, custom marker palette & substation/layer toggles, government light cartography (`#E9EEF2` + clean OSM / dark / satellite), clean toolbar, in-map search, crisp legend & right-side inspector.
5. **Systematic Page & Jury Mode Overhaul:** Upgrade Overview, National Map (fix `/maharashtra` link), Maharashtra 36-District Analysis (choropleth + fixed weight tuning), District Detail (`layerConfig` fix), Pune 1km² Micro-Grid (field names fix), Samruddhi 701km Corridor (`has_240kw`/error state fix), Highway Trip Simulator (`arrivingSocPct`/route banners), EV Demand Forecasting (live horizon/scenario scaling + honest methodology disclosure), Site Recommender (fix Sensitivity crash + map substation toggle + feasibility status), Clean Energy & Queuing (`₹` currency + NH-48 `380 km`), Data Management (working templates + preview state), Methodology & Standards (`Clause 11(1)` alignment), `NotFoundPage`, plus synchronized live-route **Jury Presentation Flow** & fixed **Executive Dossier**.
6. **Performance & Multi-Viewport Hardening:** Add `React.lazy` + `Suspense` route splitting & `manualChunks`, optimize re-renders, verify overflow & layout across all 7 breakpoints (`1920x1080` to `360x800`).
7. **Full Regression, Live Browser & Responsive Verification + Final Reports:** Re-run all 45 backend tests, production `vite build`, headless browser/Playwright/Chrome verification of all routes, interactive controls, 0 console/404 errors, Vercel static simulation, capture screenshots, and author remaining 4 Phase 10 reports (`UI_UX_IMPLEMENTATION`, `FUNCTIONAL_REGRESSION`, `RESPONSIVE_TEST`, `FINAL_ACCEPTANCE`).
