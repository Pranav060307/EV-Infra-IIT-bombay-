# ChargeAtlas India — Phase 11 Jury Defence Guide (20 Technical Questions)

**Competition:** IIT Bombay Techfest 2026–27 — EV Infrastructure Map India Challenge  
**Team:** SuperNova, Sanjivani University  
**Verification Basis:** Directly audited source code (`backend/app/`, `frontend/src/`) and verified datasets (`frontend/public/data/`).

---

### Q1. What problem does ChargeAtlas India solve?
ChargeAtlas India addresses uncoordinated EV charger siting across urban neighborhoods and access-controlled expressways by quantifying spatial charging deserts, highway spacing voids, and district EV-to-charger deficits at planning-grade accuracy using official MoRTH VAHAN 4 fleet records, BEE EV Yatra station inventories, and Ministry of Power (Sept 2024) benchmarks.

### Q2. Why is this problem important?
Across Maharashtra alone, **`886,752` cumulative registered EVs** rely on only **`25` verified public charging hubs (`96` charging points)** in the audited BEE dataset—resulting in a **`9,237:1` statewide EV-to-charger ratio**, **`24` of `36` districts** with zero indexed public chargers, **`48.3%`** of Pune urban road cells >5 km from a charger, and **zero** operational chargers on the mainline carriageway of the 701 km Samruddhi Mahamarg.

### Q3. What makes this platform different from existing EV maps?
Consumer apps (e.g., Google Maps, PlugShare, CPO apps) answer *"Where can I plug in right now?"* ChargeAtlas India answers planning questions consumer maps cannot: MoP Clause `11(1)(a/b/c)` spatial deficit mapping across `1 km × 1 km` grids and `20 km` expressway corridors, multi-criteria prioritization (`CGI`), parametric horizon sizing (`2027/2030`), Erlang-C queue saturation (`M/M/c/K`), Solar+BESS peak economics, and MCLP spatial hub optimization with full provenance transparency.

### Q4. What are the original data sources?
Core authentic inputs tracked in `/data-management` (`trust_register.json`) include:
1. **MoRTH VAHAN 4 Dashboard** (`886,752` cumulative Maharashtra EVs by 2W/3W/4W/Bus class across 36 districts; `484,305` passenger baseline record snapshot).
2. **BEE EV Yatra Portal** (`25` verified Maharashtra hub stations / `96` public charging points with lat/lon and rated kW; national reference `3,178` records noted).
3. **Census of India 2011** (`36` district demographic attributes).
4. **Survey of India / Municipal & Corridor Boundaries** (`35` Maharashtra district polygons, Pune PMC/PCMC `516.18 km²`, MSRDC 17 interchanges on Samruddhi).
5. **MSETCL / OpenStreetMap Substations & Roads** (`766` substation coordinates statewide; `13` Samruddhi substations; feeder headroom explicitly tagged as preliminary proxy).

### Q5. How is data quality assessed?
Every upload passes `backend/app/services/validator.py` and `quality_audit.json` checks: required schema columns, Maharashtra WGS-84 coordinate bounds (`15.5°N–22.5°N`, `72.5°E–81.0°E`), spatial/lexical Haversine station deduplication (`<100 m` & `>65%` name match resolving 32 duplicates), district alias harmonization, and `Trust Register` quality scoring (completeness, schema conformance, coordinate validity, freshness → `95.8%` platform data health score, **never misstated as percent of official sources**).

### Q6. How are charging gaps calculated?
District Charging Gap Index (`CGI` ∈ `[0, 100]`) combines four normalized deficit scores (`gis.py` & `api.js`):
`CGI_i = 0.35 · gap_ev_ratio + 0.25 · gap_spatial_coverage + 0.20 · gap_per_capita + 0.20 · gap_policy_deficit`.
Higher values represent more urgent supply deficit. All 4 slider weights normalize to `100%` interactively in real time on both FastAPI and Static CDN deployments.

### Q7. Why are the GIS projections selected (`EPSG:4326`, `EPSG:32643`, `EPSG:32644`)?
`EPSG:4326` (WGS-84 geographic coordinates) is the canonical GeoJSON interchange standard paired with Haversine / ellipsoidal geodesy. Because metric `1 km × 1 km` grid tessellation and buffer areas suffer latitudinal area inflation (`sec²(19°) ≈ 11.9%`) in Web Mercator (`EPSG:3857`), area and grid computation use conformal **UTM Zone 43N (`EPSG:32643`)** for Western Maharashtra/Pune and **UTM Zone 44N (`EPSG:32644`)** for Vidarbha, limiting scale error to `<0.04%`, while Web Mercator is used strictly for visual tile rendering.

### Q8. How does the Pune grid work?
`pune_grid.json` divides the Pune PMC+PCMC boundary into **`607` clipped `1 km × 1 km` UTM 43N cells** (`516.18 km²` statutory municipal area; `565.77 km²` UTM polygon union). Each cell centroid measures shortest distance to verified BEE stations (`10` Pune stations) directly (`10` cells inside station boundary `1.65%` + `20` adjacent `<1 km` = `30` cells `4.94%` complying with MoP Clause 11(1)(a)) and multiplies Euclidean distance by a calibrated **`1.32x` PMC urban road circuity factor**, classifying `293` cells (`48.3%`) beyond `5 km` road travel.

### Q9. How is the Samruddhi corridor analyzed?
We track both **`701.0 km`** MSRDC statutory curved alignment and **`644.3 km`** ellipsoidal WGS-84 trace (`643.80 km` Haversine) across **`17` interchanges**, partitioned into **`33`** 20-km evaluation segments and **`7`** 100-km heavy-duty blocks (`samruddhi_corridor.json`). While **`10`** stations sit within `20 km` lateral buffers (`9` within `5 km`, `9` within `10 km`), **`0` stations reside on the closed-access mainline carriageway**, creating `+18–25` minute assumed interchange toll exit detours; spacing compliance stands at **`27.3%`** (`9/33`) and `240 kW` heavy-duty compliance stands at **`0.0%`**.

### Q10. How are energy requirements calculated?
We clearly distinguish two calculations:
1. **Per-Segment Engineering Model (`/forecasting`, `forecasting.py`, `ExecutiveDossierModal`):** Sums vehicle class mileage (`2W: 30 km @ 35 Wh/km · 15%`, `3W: 90 km @ 80 Wh/km · 45%`, `4W: 45 km @ 160 Wh/km · 30%`, `BUS: 180 km @ 1,200 Wh/km · 85%`) divided by `η = 0.90` charger efficiency → `1,319.76 MWh/d` net / **`1,466.40 MWh/d` gross** (2024) and **`2,860.57 MWh/d` (`255.41 MW` peak)** in 2027 Base.
2. **Composite Benchmark Scalar (Historical Check):** Single-fleet heuristic (`32 km/day · 0.16 kWh/km · 25%`) yields `~620 MWh/d` on the `484,305` passenger baseline (`1,135 MWh/d` on `886,752` EVs).

### Q11. How does forecasting work?
Because open VAHAN extracts provide `4` annual cumulative milestones (`2021: 78,500` → `2024: 886,752`) rather than `60+` monthly observations, we intentionally avoid over-fitted SARIMA/LSTM claims and deploy a **Parametric Multi-Segment CAGR** engine (`N_t = N_0·(1+r_s)^t`) for `2027` and `2030` scenarios, validated transparently alongside Exponential OLS (`R² = 0.9912`, `MAPE = 4.79%`) and Linear OLS (`R² = 0.9291`, `MAPE = 43.15%`) trend bounds.

### Q12. How is the recommendation engine designed?
`MCDARecommendationEngine` scores `23` candidate locations across Pune, Samruddhi wayside amenities, and unserved district HQs on `[0, 100]` using six transparent weights: EV Demand Potential (`25%`), Distance from Existing Chargers (`20%`), Gap Severity (`15%`), Road Hierarchy (`15%`), Substation Proximity (`15%`), and Site Category (`10%`), plus 3-profile sensitivity testing (`Balanced`, `Highway`, `Grid`) reporting rank shift stability.

### Q13. How does the optimization algorithm work?
`solve_mclp_optimization(p, R)` implements a **Greedy Heuristic with Demand Coverage Saturation** that selects up to `p` sites maximizing `0.7 * marginal_newly_covered_unserved_EVs + 0.3 * 100 * MCDA_score` within Haversine radius `R`. While heuristic code does not emit a branch-and-bound MILP optimality proof, exhaustive exact enumeration across all $\binom{23}{5}=33,649$ and $\binom{23}{10}=1,144,066$ combinations verified an **empirical `0.00%` optimality gap** on our candidate dataset.

### Q14. How are constraints handled?
Hard spatial & policy constraints include: Maharashtra geographic bounding box checks on uploads, budget limit ($\sum x_j \le p$), binary cluster coverage without double-counting (`uncovered_demand[t_id] = 0.0` once covered), Haversine coverage threshold $d_{ij} \le R$, and 100% slider weight normalization across CGI and MCDA interactive tuners.

### Q15. What are the current limitations?
1. MSETCL/MSEDCL substation locations (`766` points) are real coordinates, but feeder spare MVA headroom is proxy/unverified telemetry (`PRELIMINARY SUITABILITY ANALYSIS`).
2. District demographics rely on 2011 Census baselines paired with projected 2024 totals (`886,752` VAHAN EVs).
3. Captive private depots (e.g., bus yards) and residential wallboxes are excluded from BEE EV Yatra counts, and directional carriageway access along Samruddhi hubs cannot be confirmed from open CPO coordinates alone.
4. Production Vercel deploys read-only Static Edge JSONs (`isStaticRuntime = true`); CSV/XLSX ingestion commits require local/cloud FastAPI runtime.

### Q16. How could government departments use this system?
- **State Transport / MHI:** Rank the 24 zero-charger districts by weighted `CGI`, allocate state viability-gap funding, and export printable district decision dossiers (`Dossier` modal).
- **Municipal Corporations (e.g., PMC/PCMC):** Target the `577` unserved 1 km² cells and `293` >5 km charging deserts for public land tender allocation toward FY 2029–30 targets.
- **Highway Authorities (MSRDC/NHAI):** Identify exact deficit 20-km chainage segments (`24 / 33`) and `0%` compliant `240 kW` freight corridors along Samruddhi Mahamarg.

### Q17. How can the platform scale nationally?
The dual-layer architecture (`GeoJSON/JSON boundaries + VAHAN/BEE ingestion schema`) already handles Level 1 national context. Scaling nationwide requires ingesting state-level VAHAN RTO district CSVs, national BEE EV Yatra station feeds, Survey of India national district boundaries, and regional UTM zone auto-selection (`EPSG:32642–32646` across Indian longitudes) via PostGIS.

### Q18. What happens when source data changes?
Uploading updated CSV/XLSX/GeoJSON datasets through `POST /api/v1/datasets/upload` triggers automated schema validation, Maharashtra bounding-box rejection, Haversine duplicate detection (`<100 m`), and database staging (`validator.py`). Re-running GIS and forecast endpoints immediately updates downstream CGI scores, Pune grid classifications, and candidate site rankings without hardcoded UI figures.

### Q19. How are recommendations validated?
Recommendations are validated analytically via `backend/tests/` (**`46 / 46`** automated unit & API tests), multi-profile AHP/MCDA sensitivity drift checks (`recommendations_sensitivity.json`), independent Python Haversine/Shapely spatial verification, and exhaustive combinatorial checks on MCLP. However, **ground-truth civil land title, traffic counts, and physical transformer capacity have NOT been field-surveyed**.

### Q20. What would be required before real-world policy adoption?
Five mandatory steps before issuing civil tenders:
1. Formal DisCom utility interconnection & feeder load sanction under MoP Clause 4.2 at MSEDCL/MSETCL substations.
2. Field site survey validating municipal/MSRDC land title, right-of-way clearance, and Samruddhi dual-carriageway entry/exit geometry.
3. Integration of live OCPP CPO operational status feeds (`uptime`, `occupied ports`) and Census updates once published.
4. Deployment of FastAPI + PostgreSQL/PostGIS behind production Vault-injected secrets (`APP_ENV=production`) if write ingestion workflows are enabled publicly.
5. Pilot traffic & queue validation using station telemetry to refine `1.32x` road circuity and Erlang-C `λ` arrival estimates.
