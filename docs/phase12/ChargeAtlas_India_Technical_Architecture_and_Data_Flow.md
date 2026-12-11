# ChargeAtlas India — Technical Architecture & Data Flow

**Document Scope:** Verified As-Built Architecture & Mathematical Pipelines  
**Codebase Commit:** `00afca0` / `739f1ba` (`master`) | **Live Deployment:** `dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa` (`https://ev-infra-iit-bombay.vercel.app`)

---

## 1. High-Level Architecture (Deployed Static Edge vs Development Full-Stack)

ChargeAtlas India separates **Read-Only Production Static Edge Serving** (currently deployed on Vercel at `https://ev-infra-iit-bombay.vercel.app`) from the **Local / Server FastAPI Ingestion Stack** (`backend/app/`). On Vercel production, no live writable Python backend or database instance runs; instead, `frontend/vercel.json` maps `/api/v1/*` GET paths cleanly to precomputed JSON snapshots in `/data/*.json`, and `frontend/src/services/api.js` runs deterministic client-side calculators (`isStaticRuntime = true`) for interactive parameter sweeps.

```mermaid
flowchart TB
    subgraph PROD["Production Runtime (Vercel Edge CDN - Read-Only Static Mode)"]
        UI["React 18 + Vite 5 SPA<br/>(Code-Split Lazy Routes)"]
        MAP["MapLibre GL JS Engine<br/>(Esri/OSM Tiles + GeoJSON Layers)"]
        CLIENT["Client Analytical Parity Engine (api.js)<br/>+ cleanEnergyEngine.js + simulationEngine.js"]
        EDGE["Vercel Rewrite Layer (frontend/vercel.json)<br/>/api/v1/* -> /data/*.json & /data/templates/*.csv"]
        UI --> MAP
        UI --> CLIENT
        CLIENT -->|Read-Only GET| EDGE
    end

    subgraph DEV["Development / Full-Stack Ingestion Environment (Local FastAPI + DB)"]
        API["FastAPI 0.162 + Uvicorn<br/>(/api/v1/gis, /forecasting, /recommendations, /datasets, /auth)"]
        VAL["DatasetValidator (validator.py)<br/>Schema + WGS84 Box + Haversine Dedup"]
        GIS["GIS Engine (gis.py)<br/>GeoPandas + Shapely Dual-UTM 43N/44N"]
        FC["Forecasting Engine (forecasting.py)<br/>Parametric CAGR + OLS Benchmarks"]
        REC["MCDARecommendationEngine (recommender.py)<br/>6-Criterion MCDA + Greedy MCLP"]
        DB["SQLAlchemy ORM<br/>(SQLite Dev DB or PostgreSQL/PostGIS)"]
        API --> VAL --> DB
        API --> GIS
        API --> FC
        API --> REC
    end
```

---

## 2. Frontend Architecture
- **Framework & Tooling (`frontend/package.json`, `vite.config.js`):** React 18, React Router v6, Tailwind CSS (`tokens.js`, `index.css` CSS variables with `:root` light default + `html.dark`), Recharts (`charts` chunk), Lucide React (`icons` chunk).
- **Code Splitting (`frontend/src/App.jsx` & `vite.config.js`):** Route components load asynchronously via `React.lazy()` + `Suspense`; Rollup `manualChunks` separates `react-vendor`, `maplibre`, `charts`, and `icons`, reducing entry bundle transfer (`index-D3Ekby3t.js` = `141.39 kB` / `47.66 kB` gzip).
- **Shell & Presentation Layer (`Navbar.jsx`, `Sidebar.jsx`, `Footer.jsx`, `PresentationContext.jsx`):** Collapsible desktop navigation rail (`>=1024px`), off-canvas drawer (`<1024px`), global module search, synchronized 6-step `Jury Tour`, `JuryPitchModal`, and printable `ExecutiveDossierModal`.

## 3. GIS Engine
- **Visualization Layer (`frontend/src/components/common/MapLibreMap.jsx`):** Renders GeoJSON polygons, line corridors, clustered point markers, and basemap styles (`esri_light`, `osm_standard`, `esri_dark`, `satellite`) over `#E9EEF2` map canvas (`EPSG:3857` tile display only). Implements in-map feature search, reactive camera controls (`flyTo` / `fitBounds`), and solid `bg-surface` control overlays.
- **Geodetic Computation Layer (`backend/app/services/gis.py`):** Projects vector geometry cleanly into conformal **UTM Zone 43N (`EPSG:32643`)** for Western Maharashtra/Pune and **UTM Zone 44N (`EPSG:32644`)** for Vidarbha alongside spherical Haversine (`R = 6,371 km`) / WGS-84 geodesic traces in `EPSG:4326`.

## 4. Backend Architecture (Local / Full-Stack Service)
- **`backend/app/main.py`:** Registers `api_router` under `/api/v1`, GZip compression (`min_size=1000`), structured latency logging, CORS middleware, and HTTP security header middleware.
- **API Endpoints (`backend/app/api/v1/endpoints/`):** Modules for `gis.py`, `forecasting.py`, `recommendations.py`, `datasets.py`, `auth.py`, and `health.py`.

## 5. Data Ingestion & Validation Pipeline
- Implemented in `datasets.py` and `validator.py`: enforces `.csv/.xlsx/.xls/.geojson/.json` extension whitelist, `os.path.basename()` sanitization, zero-byte rejection, `15 MB` size cap (`MAX_UPLOAD_SIZE_BYTES`), schema normalization, Maharashtra WGS-84 coordinate bounding box validation (`15.5°N–22.5°N`, `72.5°E–81.0°E`), and Haversine/RapidFuzz duplicate detection (`<100 m` & `>65%` lexical similarity).
- Isolates test fixtures from verified platform baselines (`is_synthetic` boolean flag + `Hide Test Pipeline Fixtures` default filter showing `3` core imports vs `91` historical pytest rows).

## 6. Dataset Provenance & Trust Register
- `trust_register.json` & `quality_audit.json` document `8` core platform sources (VAHAN 4, BEE EV Yatra, Census 2011, MSRDC Samruddhi, MSETCL/OSM EHV Grid, PMC/PCMC Urban Polygon, MoP 2024 Guidelines, MCDA Candidates Register) plus `22` compiled static JSON files (`data/`), SHA-256 checksums, coordinate systems, limitations, and epistemic badges (`ProvenanceBadge.jsx`).

## 7. Spatial Analysis Pipelines
- **Maharashtra District Join:** Joins `35` Survey of India district polygons cleanly across `36` tabular VAHAN 4 district records (attributing Mumbai City vs Suburban at `19.00°N` without fabricating district geometries). Evaluates 5 concentric station buffers (`1, 3, 5, 10, 20 km`).
- **Pune `1 km²` Fishnet Grid (`pune_grid.json`, `pune_summary.json`):** Tessellates `516.18 km²` statutory PMC+PCMC boundary (`565.77 km²` clipped UTM 43N fishnet union across `607` cells), measures shortest Euclidean station distance, applies calibrated **`1.32x`** urban road circuity, and computes peak (`22 km/h`) / off-peak (`35 km/h`) transit times.
- **Samruddhi Corridor (`samruddhi_corridor.json`):** Partitions the `644.3 km` WGS-84 geodetic alignment (`701.0 km` statutory MSRDC length) across `17` interchanges into `33` `20-km` evaluation segments (`9/33 = 27.3%`) and `7` `100-km` heavy-duty blocks (`0%` `>=240 kW` compliant), distinguishing `0` mainline chargers from `10` buffer hubs (`9` within `5/10 km`).

## 8. CGI & MCDA Priority Calculations
- **District CGI (`gis.py` & `api.js`):** Normalized `[0, 100]` composite gap index:
  `CGI = 0.35·gap_ev_ratio_score + 0.25·gap_spatial_score + 0.20·gap_per_capita_score + 0.20·gap_policy_score`.
- **Candidate Site MCDA (`recommender.py`):** Evaluates `23` candidate locations across 6 normalized criteria: EV Demand Potential (`25%`), Distance from Chargers (`20%`), Infrastructure Gap Severity (`15%`), Road Hierarchy (`15%`), Electrical Grid Proximity (`15%`), Land Suitability (`10%`), paired with 3 sensitivity policy weight profiles (`Balanced`, `Highway`, `Grid`).

## 9. MCLP Greedy Coverage Heuristic
- Implemented identically in `recommender.py::solve_mclp_optimization()` and client `clientSolveMCLP()` in `api.js`: greedily selects `p` candidates minimizing coverage redundancy over Haversine service radius $R$ by maximizing `0.7 * marginal_newly_covered_unserved_EVs + 0.3 * (100 * total_mcda_score)`, marking covered demand clusters saturated without double-counting. Does not run MILP branch-and-cut; verified empirically via exact brute-force check at `0.00%` optimality gap on tested `N = 23` configurations.

## 10. Forecasting Methodology
- Calibrated on **4 annual MoRTH VAHAN milestones (`2021–2024`)**: `78,500`, `189,400`, `445,200`, `886,752`.
- Implements **Parametric Multi-Segment CAGR** projections ($N_{s,t} = N_{s,2024}(1 + r_s)^{t-2024}$) alongside in-sample Exponential OLS ($R^2 = 0.9912$, `MAPE = 4.79%`) and Linear OLS ($R^2 = 0.9291$, `MAPE = 43.15%`) fits. Does not execute SARIMA or out-of-time cross-validation due to absence of monthly VAHAN series.

## 11. Energy, Queueing, Solar+BESS & Freight Calculations
- **Public EV Energy (`forecasting.py`, `api.js`, `ExecutiveDossierModal.jsx`):** Uses segment parameters (`2W: 30 km, 35 Wh/km, 15%`, `3W: 90 km, 80 Wh/km, 45%`, `4W: 45 km, 160 Wh/km, 30%`, `BUS: 180 km, 1,200 Wh/km, 85%`) divided by `η = 0.90` efficiency (`1,466.40 MWh/d` gross in 2024; `2,860.57 MWh/d` & `255.41 MW` peak in 2027 Base). Peak power applies `(E_daily / 14h) * 1.25`.
- **Clean Energy & Grid Engine (`cleanEnergyEngine.js`):**
  - `M/M/c/K` Erlang-C delay estimation (`calculateStationQueue`).
  - `calculateSolarCanopyBESS`: `5.4 kWh/m²/day` irradiance × `0.80` PR across `330` days, `8.5%` WACC Capital Recovery Factor (25-yr PV / 10-yr BESS), producing **`₹8.70/kWh`** LCOE and **`7.2-year` payback** (`140.3 t CO2/yr`) at `120 kWp / 250 kWh`.
  - `calculateV2GPeakShaving` & `calculateFreightMCS` (`250 trucks / 100 km/day`: `101.3 MWh/d`, `8` hubs, corrected **`6,847 tonnes CO2/yr`**).

## 12. Deployment Architecture & Static Edge Read-Only Limits
- Compiled Vite assets (`dist/`) are published via `vercel --cwd frontend --prod --yes` (`dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa`).
- Vercel routes SPA paths (`/` .. `/methodology`) to `index.html` (`max-age=0, must-revalidate`), immutable hashed `/assets/*` (`max-age=31536000`), and `/data/*.json` + `/api/v1/*` rewrites (`max-age=86400`).
- Upload, validation, commit-to-DB, and user registration mutations require the FastAPI service and remain disabled/read-only in production Static Edge mode (`backendLive = false` in `DataManagementPage.jsx`).

## 13. Security Controls, Failure Handling & Reliability
- **Backend Security:** `PBKDF2-HMAC-SHA256` password hashing (`100k` iterations), `HS256` JWT signing, strict security response headers, CORS allow-listing, public admin self-registration blocked (`HTTP 403`), `/seed-demo-users` blocked in production (`HTTP 403`), `15 MB` upload limits, per-worker in-memory auth rate limiting (`180/min`).
- **Frontend Resilience:** React `ErrorBoundary`, `ErrorState` retry controls, request-safe `api.js` fallback lookup only when verified static JSON exists (`STATIC_FALLBACKS`), zero silent hiding of server failures on upload/delete actions.

## 14. Current Limitations & Engineering Roadmap
- Feeder MVA spare capacity (`766`-entry substation reference / `13` mapped hub points) is a proximity proxy pending MoP Clause 4.2 DisCom SCADA telemetry.
- Historical forecasting lacks monthly granularity and out-of-time test splits.
- Real-user field RUM (`CrUX` / Vercel Speed Insights) is not yet enabled.
- Production CI auto-deploy requires aligning Vercel's GitHub linkage to `Pranav060307/EV-Infra-IIT-bombay-` (`master`).
