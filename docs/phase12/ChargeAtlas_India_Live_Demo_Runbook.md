# ChargeAtlas India — Live Demonstration Runbook

**Target Duration:** 5 Minutes (`300 seconds`)  
**Primary URL:** `https://ev-infra-iit-bombay.vercel.app`  
**Backup Offline URL:** `http://localhost:4173` (`npm --prefix frontend run preview -- --port 4173` from `D:\EV Infra`)  
**Backup Visual Folder:** [`docs/phase12/demo/`](./demo/)

---

## Pre-Flight Check (Before Entering Jury Hall)

1. Open `https://ev-infra-iit-bombay.vercel.app/` in Google Chrome (`1440×900` or `1366×768`, Light Mode default).
2. Confirm header status badge displays **`STATIC EDGE CDN`** (explicitly confirming read-only Edge archive runtime) and zero console errors exist.
3. Have local static preview (`npm --prefix frontend run preview -- --port 4173`) and local [`demo/`](./demo/) PNG folder open in background tabs in case campus internet stalls.
4. **Operational Boundary Rule:** Never attempt CSV upload/commit actions during live Vercel demonstration—production is strictly read-only for data mutations; demonstrate Trust Register & template downloads instead.

---

## Exact Live Sequence (10 Verified Production Steps)

| Step | Time | Route / Action | Exact UI Element to Click / Inspect | Expected Screen Output | Key Jury Takeaway & Recovery Plan |
|---|---|---|---|---|---|
| **1** | `0:00–0:25` | Open `https://ev-infra-iit-bombay.vercel.app/` | Inspect Overview KPI strip & Recharts bar/donut visuals | `Executive Infrastructure Overview`, **`886,752` EVs**, `25` BEE hubs, `96` points, `9,237:1` ratio | **Notice:** `OBSERVED DATA` badges vs `CALCULATED` ratio. *Fallback:* Open [`demo/overview.png`](./demo/overview.png). |
| **2** | `0:25–0:55` | Click **`Maharashtra (36 Dist.)`** in left sidebar (`/maharashtra`) | Wait ~1s for GeoJSON polygons; inspect default **`Pune`** card; click **`Tune CGI Weights`** button | `35` choropleth polygons, mean CGI **`98.2 / 100`**, `24 / 36` zero-charger districts highlighted in crimson | **Explain:** `35` SOI polygons harmonized across `36` VAHAN districts + explicit disclosure banner above cards. |
| **3** | `0:55–1:25` | Scroll to district ranking table on `/maharashtra` | Click **`Nagpur`** row, then click `Open Nagpur Deep Dive →` (`/districts/Nagpur`) | District Profile (`64,740` EVs, `2` hubs / `8` points, `96.5` CGI), segment bars, station table | **Notice:** Interactive selection updates map camera, breakdown charts, and station list. *Fallback:* Use search bar (`Jump to district...`). |
| **4** | `1:25–2:00` | Click **`Pune 1 km² Grid`** in sidebar (`/pune-grid`) | Click **`Deficit`** filter button (`All (607)` → `Deficit` → shows `597` unserved cells) | Map filters to unserved cells over Esri Light Pune street canvas; `293` >5 km deserts (`48.3%`) highlighted | **Notice:** `30` cells (`4.94%`) <=1 km reach vs `577` unserved (`95.06%`) and `1.32x` road circuity factor. |
| **5** | `2:00–2:20` | Remain on `/pune-grid` map | Click **`PUN-GRID-0001`** polygon (or any colored cell) on MapLibre canvas | Micro-Grid Cell Inspector card shows `Clipped Area`, `Euclidean Distance`, `Road Est. (1.32x)`, Peak/Off-Peak travel mins | **Explain:** Calculated accessibility tier (`EXTENDED_TRANSIT`) ≠ physical field survey. *Fallback:* Open [`demo/pune-grid.png`](./demo/pune-grid.png). |
| **6** | `2:20–2:55` | Click **`Samruddhi Corridor`** in sidebar (`/samruddhi-corridor`) | Inspect KPI cards & toggle **`20 km Buffer`** / **`Interchanges`** checkboxes | `701.0 km` statutory vs `644.3 km` WGS-84 alignment, `27.3%` (`9/33`), `0%` `240 kW` compliance, `0 MAINLINE` | **Explain:** Distinction between `0` mainline carriageway hubs and `10` off-corridor buffer stations requiring toll exit detours. |
| **7** | `2:55–3:35` | Click **`Site Recommendations`** in sidebar (`/site-recommendations`) | Click **`Solve MCLP`** (`Budget: 5 Sites`, `Radius: 2.0 km`), click **`Scenarios`** & **`Sensitivity`** tabs, note orange **`PRELIMINARY`** banner | Ranks `23` sites (`CAND-SAM-006` #1 at `91.3`), displays greedy MCLP coverage & 13 substation proxy disclosure | **Notice:** Substations show spatial proximity ONLY (`PRELIMINARY`), NOT confirmed DisCom feeder capacity. |
| **8** | `3:35–4:05` | Optional quick view of **`EV Demand Forecasting`** (`/forecasting`) or switch `2027` → `2030` | Click **`2030`** pill button & select `Aggressive` scenario | `SCENARIO FLEET` updates cleanly (`1,854,582` → `6,203,677`); model validation tab explains 4-point annual trend fits | **Notice:** Explicit `MODELLED / SCENARIO` chips and `4 annual VAHAN observations` limitation notice. |
| **9** | `4:05–4:35` | Click **`Methodology & Specs`** (`/methodology`) then **`Data Management`** (`/data-management`) | Click `VAHAN 4 EV Registration Census` row → inspect metadata modal (`Publisher`, `CRS`, `SHA-256`, `Limitations`) → press `Escape` | Shows complete provenance chain, `95.8%` platform health (`488,283` rows), and `Static Edge Archive Mode (Read-Only)` banner | **Rule:** Never click "Stage Dataset" to pretend live upload works on production Vercel; point out read-only honesty banner. |
| **10** | `4:35–5:00` | Click **`Dossier`** button in top navy header (`ExecutiveDossierModal`) | Inspect `Pune District` segment-weighted `242.3 MWh/d` demand & `MoP` scorecard → highlight **`Print / Save PDF`** button | Crisp paper-white decision report ready for government briefings & review | *Emergency Finish:* If connection fails mid-demo, switch tab to [`docs/phase12/demo/`](./demo/) PNGs or `localhost:4173`. |
