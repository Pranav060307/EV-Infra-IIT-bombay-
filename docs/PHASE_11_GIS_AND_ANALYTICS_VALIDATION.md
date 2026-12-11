# ChargeAtlas India — Phase 11 Independent GIS & Analytics Validation Report

**Validation Date:** 2026-12-11  
**Verification Method:** Independent Python (`Shapely`, `GeoPandas`, `math.asin` Haversine, exact combinatorial `itertools.combinations`) recalculation directly against production JSON/GeoJSON datasets and backend service modules (`backend/app/services/*.py`).

---

## 1. Maharashtra State & 36-District Analysis Validation

- **Source Files Inspected:** `frontend/public/data/district_analysis.json`, `maharashtra_districts.json`, `stations.json`.
- **Recalculated Results:**
  - **Admin Geometry vs Tabular Records:** `35` boundary polygons in `maharashtra_districts.json` (Census 2011 unified Mumbai polygon) vs `36` revenue districts in `district_analysis.json` (Mumbai City & Mumbai Suburban split tabularly).
  - **Cumulative EV Fleet:** Exact district sum = **`886,752 EVs`**, matching reported `total_ev_registered = 886,752` (`2W: 589,450 [66.47%]`, `3W: 137,900 [15.55%]`, `4W: 157,000 [17.71%]`, `BUS: 2,402 [0.27%]`).
  - **Charging Supply:** **`25` stations** and **`96` verified public charging points** matched across `stations.json` point sum (`96`) and `district_analysis.json` district sum (`96`), leaving **`24 / 36` districts with `0` verified public points**.
  - **State EV-to-Charger Ratio:** `886,752 / 96 = 9,237.00 : 1` (exact match).
  - **CGI Arithmetic Verification:** Mean across 36 districts = `98.25` (rounded `98.2` reported). Recomputed Pune CGI using `gis.py` / `district_analysis.json` weights:
    `0.35 * 100.0 + 0.25 * 75.7 + 0.20 * 93.4 + 0.20 * 89.14 = 90.433` → matches stored `90.4`.

---

## 2. Pune 1 km × 1 km Urban Grid Validation

- **Source Files Inspected:** `frontend/public/data/pune_grid.json`, `pune_summary.json`, `pune_urban_boundary.json`, `stations.json`.
- **Recalculated Geometry & Areas (UTM Zone 43N `EPSG:32643`):**
  - **Grid Inventory:** Exact **`607` clipped 1 km × 1 km cells**.
  - **Statutory Municipal Area vs Envelope Polygon Area:**
    - Statutory PMC (`331.26 km²`) + PCMC (`184.92 km²`) area = **`516.18 km²`** (stored header metadata).
    - Recomputed UTM 43N Shapely polygon area of `pune_urban_boundary.json` = **`565.97 km²`**, and summed UTM 43N clipped areas across the 607 cells = **`565.77 km²`**.
- **Nearest-Station Geodesy & Road Circuity Check:**
  - Computed independent spherical Haversine distance from all 607 cell centroids to the `10` verified Pune stations in `stations.json`: maximum deviation from stored `nearest_station_distance_km` is `0.197 km` (explained by UTM 43N metric centroid vs spherical approximation).
  - Road circuity ratio `road_distance_estimate_km / nearest_station_distance_km` verified at **`1.32x`** (`1.310–1.333` rounding range).
- **Verified Tier Counts (`Sum = 607`):**
  - Direct station containment (`BENCHMARK MET`): **`10` cells (`1.65%`)**
  - Adjacent `<1 km` (`ADJACENT BUFFER`): **`20` cells (`3.29%`)**
  - Combined `<=1 km` MoP Clause 11(1)(a) reach: **`30` cells (`4.94%`, rounded `4.9%`)**; **`577` unserved planning cells (`95.06%`)**.
  - Multi-tier `1.32x` road distance breakdown:
    - `<1 km`: **`17` cells (`2.8%`)**
    - `1–3 km`: **`135` cells (`22.2%`)**
    - `3–5 km`: **`162` cells (`26.7%`)**
    - **`>5 km` Charging Deserts**: **`293` cells (`48.3%`)** (Exact sum: `17 + 135 + 162 + 293 = 607`).
  - Euclidean distance counts (`nearest_station_distance_km`): `<=1 km`: `31`; `>2 km`: `484`; `>3 km`: `374`; `>5 km`: `180`.

---

## 3. Samruddhi Mahamarg Corridor Validation

- **Source Files Inspected:** `samruddhi_corridor.json`, `samruddhi_alignment.json`.
- **Recalculated Results:**
  - **Corridor Lengths:** Integrated Haversine length across `17` alignment coordinates = **`643.80 km`** (closely matching stored ellipsoidal WGS-84 trace **`644.3 km`**), vs **`701.0 km`** statutory MSRDC curved design length.
  - **Segment Compliance (`20 km` Norm):** `33` segments across the centerline, `9` compliant proximity segments (`9 / 33 = 27.27% → 27.3%`), `24` deficit segments.
  - **Heavy-Duty `100 km` Blocks (`>=240 kW`):** `7` blocks evaluated, **`0 / 7` compliant (`0.0%`)**.
  - **Interchanges & Buffers:** `17` interchanges in corridor array (`total_stations_in_buffer = 10` within `20 km`, `9` within `5 km`, `9` within `10 km`, `8` off-expressway wayside hubs), **`0` operational mainline carriageway chargers**. Detour friction remains an assumption-based operational model (`+18 to +25 min` toll plaza exit/wait/transit penalty) rather than telemetry observations.

---

## 4. EV Fleet Energy Demand Validation

- **Baseline Single-Rate Heuristic Calculation (`484,305` Oct 2024 historical core snapshot vs `886,752` full VAHAN state stock):**
  - Historical baseline scalar: `484,305 × 32 km/day × 0.16 kWh/km × 0.25 public share / 1,000 = 619.91 MWh/day` (~`620 MWh/day`).
  - Full 36-district scalar: `886,752 × 32 × 0.16 × 0.25 / 1,000 = 1,135.04 MWh/day`.
- **Multi-Segment `SEGMENT_SPECS` Engineering Model (Used in `forecasting.py`, `api.js`, & `/forecasting`):**
  - Weighted across verified counts (`2W: 589,450 @ 30 km, 35 Wh/km, 15% public`; `3W: 137,900 @ 90 km, 80 Wh/km, 45% public`; `4W: 157,000 @ 45 km, 160 Wh/km, 30% public`; `BUS: 2,402 @ 180 km, 1,200 Wh/km, 85% public`):
    - **2024 Net Demand:** `1,319.76 MWh/day` (**`1,466.40 MWh/day` gross wall-plug demand** at `eta = 0.90` charger efficiency).
    - **2027 Base Scenario (`1,854,582 EVs`):** Independently verified segment sum = **`2,860.57 MWh/day`**, Peak Power `(2,860.57 / 14) × 1.25 = 255.41 MW`, MoP 1:28 target `ceil(1,854,582 / 28) = 66,236` points (deficit `66,140`, Est. CapEx `₹5,291.2 Cr`). Matches `forecasting_demand.json` verbatim.

---

## 5. Forecasting Model Validation & Reproducibility

- **Historical Dataset Coverage:** `4` annual MoRTH VAHAN milestones (`2021: 78,500`, `2022: 189,400`, `2023: 445,200`, `2024: 886,752`). Zero weekly/monthly telemetry exists in open VAHAN extracts; accordingly, SARIMA/Prophet models are intentionally not used.
- **Reproduced Model Fit Metrics (`2021–2024` Annual Curve):**
  - **Exponential OLS (`N_t = 81,782 · exp(0.813·t)`):** Recomputed `R² = 0.9910`, `MAE = 22,087.7`, `RMSE = 29,428.0`, `MAPE = 4.79%` (stored: `R² = 0.9912`, `MAE = 22,000.3`, `MAPE = 4.79%`).
  - **Linear OLS (`N_t = -2,120 + 268,056·t`):** Recomputed `R² = 0.9291`, `MAE = 82,663.0`, `RMSE = 82,789.1`, `MAPE = 43.15%` (exact match).
  - **Horizon Forecasts:** Parametric CAGR (`N_t = N_0 · (1 + r_s)^t`) reproduces both `2027 BASE` (`1,854,582 EVs`) and dynamic client scenario projections deterministically across `2027` and `2030`.
  - **Limitation:** Because only 4 annual data points exist without an out-of-time multi-year holdout partition, `R²` reflects in-sample trend curve fit and is unsuitable for short-horizon seasonal accuracy claims.

---

## 6. Optimization (`MCDARecommendationEngine` MCLP) Validation

- **Actual Implementation Inspected (`backend/app/services/recommender.py` lines 260–360):**
  - Algorithm: **Greedy Heuristic with Demand Saturation**, selecting candidate $j$ maximizing `0.7 * marginal_newly_covered_unserved_EVs + 0.3 * (100 * total_mcda_score)` over Haversine service radius $R$.
  - Constraints enforced: $\sum x_j \le p$, binary selection without replacement, Haversine radius membership $d_{ij} \le R$.
  - **Theoretical Guarantee:** Greedy heuristic does NOT invoke an MILP solver (`PuLP`/`HiGHS`/`OR-Tools`) and therefore does NOT prove global optimality mathematically on arbitrary graphs.
- **Empirical Exact Combinatorial Optimality Check (`N = 23` candidates):**
  - Brute-force exact maximization of `sum(w_i * y_i)` across all $\binom{23}{5} = 33,649$ and $\binom{23}{10} = 1,144,066$ combinations yielded:
    - `MCLP(p=5, r=2.0 km)`: Greedy = `163,898 EVs` vs Exact Global Max = `163,898 EVs` (**`0.00%` Optimality Gap**)
    - `MCLP(p=5, r=10.0 km)`: Greedy = `163,898 EVs` vs Exact Global Max = `163,898 EVs` (**`0.00%` Optimality Gap**)
    - `MCLP(p=10, r=5.0 km)`: Greedy = `257,635 EVs` vs Exact Global Max = `257,635 EVs` (**`0.00%` Optimality Gap**)
