# ChargeAtlas India — Phase 11 Data Discrepancy Resolution Report

**Resolution Date:** 2026-12-11  
**Scope:** Reconciling historical Phase 4–9 figures, UI formulas, model solver documentation, and competition pitch guides against actual source datasets (`frontend/public/data/*.json`) and computation engines.

---

## 1. Pune Charging Desert Counts (`293` vs `219` vs `30.3%`)

- **Confirmed Discrepancy:** Earlier project reports (`PHASE_8_GIS_AND_POLICY_AUDIT.md`, `PHASE_9_DATA_AUTHENTICITY_AUDIT.md`) and **`frontend/src/pages/MethodologyPage.jsx` line 121** cited **`219 cells (36.1%)`** as either `>2 km`, `>3 km`, or `>5 km` deserts, while `PuneAnalysisPage.jsx` and `pune_summary.json` reported **`293 cells (48.3%)`** beyond `5 km`. Meanwhile, `516.18 km²` statutory municipal area differed slightly from the Shapely sum of clipped cells.
- **Root Truth Verified Directly from `pune_grid.json` & `pune_summary.json` (`607` UTM Zone 43N cells):**
  - **Road-Network Circuity Model (`1.32x` PMC calibrated):**
    - `<= 1 km` (`DIRECT_WALKING`): **`17` cells (`2.8%`)**
    - `1–3 km` (`URBAN_NEIGHBORHOOD`): **`135` cells (`22.2%`)**
    - `3–5 km` (`EXTENDED_TRANSIT`): **`162` cells (`26.7%`)**
    - **`> 5 km` (`CHARGING_DESERT`): `293` cells (`48.3%`)** (`17 + 135 + 162 + 293 = 607`).
  - **Euclidean Nearest-Station Distance (`nearest_station_distance_km`):**
    - Direct Station Containment (`BENCHMARK MET`): **`10` cells (`1.65%`)**
    - Adjacent `<1 km` (`ADJACENT BUFFER`): **`20` cells (`3.29%`)** → Combined MoP `<= 1 km` Reach = **`30` cells (`4.94%`, rounded `4.9%`)**; **`577` unserved cells (`95.06%`)**.
    - Centroid `> 2 km`: `484` cells (`> 2 km` road: `532`); `> 3 km`: `374` cells (`> 3 km` road: `455`); `> 5 km`: **`180` cells** (`29.65%`).
  - **Municipal vs Envelope Polygon Area:** Statutory PMC (`331.26 km²`) + PCMC (`184.92 km²`) area = **`516.18 km²`**; UTM 43N Shapely polygon area of `pune_urban_boundary.json` = **`565.97 km²`** (607 clipped fishnet cells sum = **`565.77 km²`**).
- **Root Cause & Fix Applied:** `219 cells (36.1%)` was a stale pre-deduplication intermediate figure. **Updated `MethodologyPage.jsx` (Section 1) and `IIT_BOMBAY_TECHFEST_PITCH_SCRIPT.md`** to report **`293` cells (`48.3%`) `>5 km` road-network deserts**, **`30` cells (`4.94%`) `<=1 km` MoP reach** (`10` direct + `20` adjacent), and both **`516.18 km²` statutory** / **`565.77 km²` UTM fishnet** areas consistently.

---

## 2. Data Authenticity & Platform Quality Score (`97.2%` vs `95.8%`)

- **Confirmed Discrepancy:** `PHASE_9_DATA_AUTHENTICITY_AUDIT.md` cited a **`97.2% Authenticity Rating`**, whereas `quality_audit.json` (served live on `/data-management`) reports **`overall_platform_data_health: 95.8`**. Neither figure is a literal `"% of real vs synthetic records"`.
- **Exact Methodology Clarification:**
  - `trust_register.json` catalogues **`8` core sources** with quality scores across completeness (`100%`), schema conformance (`100%`), geocoding integrity, and temporal freshness: simple mean across all 8 catalogued datasets = **`95.96%`**, matching `quality_audit.json` **`overall_platform_data_health: 95.8%`**.
  - By **verification tier** across the `8` registered datasets: `5 / 8` (**`62.5%`**) are `VERIFIED`, `1 / 8` (`12.5%` — MSETCL/MSEDCL substation proxy headroom) is `PARTIALLY_VERIFIED`, and `2 / 8` (`25.0%` — CAGR forecast & MCDA weights) are explicitly classified `MODELLED` / `PRELIMINARY`. By monitored record share (`488,283` rows in `quality_audit.json`), **`0` records are fabricated or synthetic in production**.
- **Fix Applied:** Reconciled explanations in `TECHFEST_JURY_QA_MASTER_GUIDE.md` (Q10), `IIT_BOMBAY_TECHFEST_PITCH_SCRIPT.md`, and Phase 11 documentation so rubric quality scores (`95.8%` / historical `97.2%`) are never misstated as a raw authenticity fraction.

---

## 3. Energy Demand Equations (`32 km/day · 0.16 kWh/km · 25%` vs `SEGMENT_SPECS`)

- **Confirmed Discrepancy:** Legacy docs (and `ExecutiveDossierModal.jsx`) used a single composite scalar (`32 km/day × 0.16 kWh/km × 25% public share`):
  - On `484,305` historical passenger EVs: `484,305 × 32 × 0.16 × 0.25 / 1,000 = 619.91 MWh/day` (~`620 MWh/day`).
  - On full `886,752` VAHAN state fleet: `886,752 × 32 × 0.16 × 0.25 / 1,000 = 1,135.04 MWh/day`.
  - Meanwhile, `forecasting.py`, `api.js`, and `/forecasting` compute energy dynamically per vehicle segment using `SEGMENT_SPECS` (`2W: 30 km, 35 Wh/km, 15%`, `3W: 90 km, 80 Wh/km, 45%`, `4W: 45 km, 160 Wh/km, 30%`, `BUS: 180 km, 1,200 Wh/km, 85%`) divided by `η = 0.90` wall-plug efficiency (`1,319.76 MWh/day` net / **`1,466.40 MWh/day` gross** in 2024; **`2,860.57 MWh/day`** in 2027 Base).
- **Additional Code Unit Defect Discovered & Fixed (`cleanEnergyEngine.js`):** In `calculateFreightMCS`, heavy truck diesel volume in **Liters** (`dailyFreightTrucks * 365 * 0.28 * 100 = 2,555,000 L`) was divided by `10.0` instead of `1000.0`, overstating CO2 abatement by **100×** (`684,740` instead of **`6,847` tonnes CO2/year**). Fixed line 247–248 cleanly.
- **Additional Equation Sync Fix (`MethodologyPage.jsx` & `ExecutiveDossierModal.jsx`):**
  - Updated `ExecutiveDossierModal.jsx` to calculate district public demand via `SEGMENT_SPECS / 0.90` whenever `ev_2w/3w/4w/bus` breakdown fields exist (`district_analysis.json` provides all four on every district), keeping scalar fallback clearly labeled.
  - Fixed `MethodologyPage.jsx` Section 3 CGI equation from stale `35/30/20/15` (`gap_highway_score`) to exact codebase formula **`0.35·gap_ev_ratio_score + 0.25·gap_spatial_score + 0.20·gap_per_capita_score + 0.20·gap_policy_score`** (`gis.py`) and added `/ (η · 1,000,000)` (`η = 0.90`) to Section 4.

---

## 4. Optimization Solver Optimality & Forecasting Presentation Consistency

- **Optimization Solver Truth (`recommender.py`):** `MCDARecommendationEngine.solve_mclp_optimization()` uses a **Greedy Heuristic with Demand Saturation** (`0.7 * marginal_demand + 0.3 * 100 * total_mcda_score`), NOT a mathematical branch-and-bound MILP solver (`PuLP`/`OR-Tools`). Therefore, solver code itself does not establish universal global optimality proof. However, independent exhaustive enumeration over all $\binom{23}{5}=33,649$ and $\binom{23}{10}=1,144,066$ combinations verified an **empirical `0.00%` optimality gap** on our `(5, 2km)`, `(5, 10km)`, and `(10, 5km)` benchmarks.
- **Pitch & Q&A Reconciliations Applied (`TECHFEST_JURY_QA_MASTER_GUIDE.md` & `IIT_BOMBAY_TECHFEST_PITCH_SCRIPT.md`):**
  - Removed outdated **SARIMA 60-month / `R² = 0.942`** claim (replaced with actual `4`-milestone VAHAN Parametric CAGR + Exponential OLS `R² = 0.9912` / Linear OLS `R² = 0.9291` backtests).
  - Removed false `"branch-and-cut"` claim on Q7 and corrected Solar+BESS (`120 kWp / 250 kWh`) LCOE narrative (`₹3.45/kWh` → dynamically calculated `₹8.70/kWh` at 8.5% WACC CRF, `7.2-year` payback, `140.3 tonnes CO2/yr`) and Maharashtra Pune CGI score (`0.34` → `90.4 / 100`).
