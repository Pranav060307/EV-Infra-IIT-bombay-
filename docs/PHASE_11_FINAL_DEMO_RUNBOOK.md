# ChargeAtlas India — Phase 11 Final 5-Minute Jury Demonstration Runbook

**Competition:** IIT Bombay Techfest 2026–27 — EV Infrastructure Map India Challenge  
**Team:** SuperNova, Sanjivani University  
**Starting Production URL:** `https://ev-infra-iit-bombay.vercel.app`  
**Recommended Display Mode:** Desktop/Laptop Chrome (`1440×900` or `1366×768` at 100% browser zoom, Light-First Government Theme)

---

## 1. Pre-Demo T-Minus 10 Minute Readiness Checklist

1. Confirm Wi-Fi / Hotspot latency to `https://ev-infra-iit-bombay.vercel.app` (`HTTP 200`, <1s LCP).
2. Open Chrome to `https://ev-infra-iit-bombay.vercel.app/` in a clean tab (bookmarks hidden, DevTools closed).
3. Verify header displays **`STATIC EDGE CDN`** (or **`FASTAPI + SQLITE`** if running local demo laptop server) with **Light Mode** active.
4. Keep backup offline bundle terminal ready in `d:\EV Infra`: `npx --prefix frontend vite preview --port 4173` (or `frontend/dist/`) plus high-resolution PNG screenshots under `docs/screenshots/phase10/`.

---

## 2. Exact Timed Navigation & Talking Flow (5:00 Total)

| Time | Target Route / Action | What to Point Out Visually | Verified Production Facts to State |
|---|---|---|---|
| **0:00 – 0:30** | **Problem & Platform (`/` Overview)** | Point to `PageHeader`, `OBSERVED DATA` badges, KPI strip (`886,752` EVs, `25` stations, `96` points, `9,237:1` ratio) and top-6 district gap bar chart. | Consumer station apps show *where chargers exist*. ChargeAtlas India exposes *where chargers are missing* across VAHAN 4, BEE EV Yatra, Census 2011, and MoP Sept 2024 norms. |
| **0:30 – 1:10** | **National Context (`/national-map`)** | Click `All India View` → `Focus Maharashtra` → filter CPO dropdown (`All Operators (25)`) → click a station card to open inspector drawer. | Links national state EV density context cleanly down to verified GPS station points across Maharashtra without synthetic marker filler. |
| **1:10 – 1:50** | **Maharashtra Districts (`/maharashtra`)** | Point to 36-district choropleth & table (`24 / 36` districts at `0` public points), toggle `Tune CGI Weights` slider cleanly, and point to 5 UTM spatial buffer bars. | 35 Survey of India polygons harmonized cleanly across all 36 VAHAN revenue districts (attributing Mumbai splits at `19.00°N`). Average CGI priority score: **`98.2 / 100`** (`Pune = 90.4 / 100`). |
| **1:50 – 2:40** | **Pune 1 km² Grid (`/pune-grid`)** | Click `Deficit` filter (`597` unserved cells), inspect **`PUN-GRID-0001`** card showing Euclidean vs `1.32x` road distance & travel time, switch basemap `Light Canvas` → `Street / OSM`. | `607` UTM Zone 43N 1 km × 1 km cells across `516.18 km²` statutory (`565.77 km²` envelope): only **`10` cells (`1.65%`)** contain a station, **`30` (`4.94%`)** are within 1 km reach, and **`293` (`48.3%`)** exceed `5 km` road travel (`1.32x` circuity). |
| **2:40 – 3:25** | **Samruddhi Corridor (`/samruddhi-corridor` → optional `/route-planner`)** | Point to `701 km` statutory / `644.3 km` WGS-84 geodetic alignment, `27.3%` 20 km spacing (`9/33` segments), `0.0%` `240 kW` heavy-duty compliance, and toggle corridor buffer/interchange layers. | Zero chargers sit on the access-controlled mainline carriageway (`0` mainline hubs); all `10` buffer stations require toll plaza exit detours (+`18–25` min modeled friction). |
| **3:25 – 4:15** | **Site Optimization (`/site-recommendations`)** | Click **`Solve MCLP`**, switch to **`Scenarios`** (`+5 / +10 / +20`), switch to **`Sensitivity`** matrix, and point to the orange **`PRELIMINARY SUITABILITY ANALYSIS`** notice & `Substations (13)` overlay. | Ranks `23` parcels via transparent 6-criteria MCDA + Greedy MCLP heuristic (verified empirically at `0.00%` combinatorial gap across 23 sites). Explicitly discloses substation feeder MVA is preliminary suitability only. |
| **4:15 – 4:45** | **Transparency & Specs (`/data-management` → `/methodology` or `Dossier`)** | Open a Trust Register dataset row modal showing Publisher URL, CRS, `SHA-256`, and `Known Limitations`; press `Escape`; click `Dossier` header button to show 1-click printable decision report. | Separates `Observed`, `Calculated`, `Modelled`, `Scenario`, and `Preliminary` tiers cleanly. Shows `95.8%` platform data health across `488,283` monitored rows. |
| **4:45 – 5:00** | **Conclusion (`/` or `Jury Tour` exit)** | Summarize practical government/CPO adoption readiness. | Enables MHI, MSRDC, urban authorities, and DisComs to deploy capital strictly where spatial deserts and grid feasibility intersect. |

---

## 3. Backup & Disaster Recovery Steps During Live Demo

| Failure Condition | Immediate 5-Second Recovery Action |
|---|---|
| **Map tiles (`Esri` / `OSM`) slow or blocked on campus Wi-Fi** | Boundaries, Pune 607 grid polygons, Samruddhi alignment, and all 25 stations stay visible over `#E9EEF2` vector canvas (`geojson` vector layers do not depend on raster tiles). Or click Basemap selector → `Dark Canvas` / `Street / OSM`. |
| **Spotty internet or DNS drop during presentation** | Switch browser tab to local static preview (`npm --prefix frontend run preview -- --port 4173`) — **exact identical production build (`frontend/dist/`) running offline locally with zero external API dependencies**. |
| **Accidental click / deep zoom off Maharashtra map** | Click the circular `Reset map extent` (`RotateCcw`) button in MapLibre's top-right toolbar. |
| **Projector / Screen resolution smaller (`1024×768` or `1366×768`)** | Click **`Collapse Rail`** at the bottom-left of the Navy sidebar (`Sidebar.jsx`) to free +`188 px` horizontal width for GIS maps cleanly. |
| **Total hardware / browser blackout** | Open local slide backup folder [`docs/screenshots/phase10/`](file:///d:/EV%20Infra/docs/screenshots/phase10/) (`01` through `12`) matching every module visually. |
