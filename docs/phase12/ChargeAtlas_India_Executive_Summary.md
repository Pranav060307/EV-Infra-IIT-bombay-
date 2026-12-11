# ChargeAtlas India — Executive Summary

**Project:** ChargeAtlas India — Evidence-Led EV Infrastructure Intelligence & Spatial Planning Platform  
**Competition:** IIT Bombay Techfest 2026–27 — EV Infrastructure Map India Challenge  
**Team:** SuperNova, Sanjivani University | **Developer Lead:** Pranav Jadhav  
**Production URL:** `https://ev-infra-iit-bombay.vercel.app` (`dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa`)  
**Repository:** `https://github.com/Pranav060307/EV-Infra-IIT-bombay-` (Release `00afca0` / `739f1ba`, Branch `master`)

---

## 1. Problem Statement
Public EV charging rollouts across India largely follow commercial point-of-interest heuristics rather than spatial equity or grid capacity constraints. In Maharashtra (`886,752` cumulative EV registrations across `36` revenue districts as of October 2024), only `25` public hub stations (`96` charging points) are indexed in the audited Bureau of Energy Efficiency (BEE) EV Yatra sample—an average ratio of `9,237 EVs per indexed public charging point`, with `24` districts recording zero indexed public chargers. Note that absence of indexed public hubs does not imply zero private, captive fleet, or home wallbox installations.

## 2. Our Solution
ChargeAtlas India is a geospatial planning decision-support platform designed for transport departments, urban local bodies, highway authorities, utilities, and Charge Point Operators (CPOs). Unlike consumer charger-finder applications, ChargeAtlas links vehicle fleet pressure, municipal `1 km × 1 km` micro-grid accessibility, expressway segment compliance, multi-criteria prioritization, parametric horizon sizing, and dataset audit traceability into one unified workflow.

## 3. Data Foundation & Provenance Discipline
Every figure is strictly classified across provenance tiers (`Official Source Observation`, `Verified Dataset Record`, `Calculated Metric`, `Modelled Result`, `Preliminary Proxy`, `Scenario Assumption`, `Unverified`). Core inputs combine:
- **MoRTH VAHAN 4 (`886,752` EVs across 36 districts; `2021–2024` annual milestones)**
- **BEE EV Yatra (`25` verified Maharashtra stations / `96` points)**
- **Ministry of Power Revised Guidelines dated 17 Sept 2024 (`Clauses 11(1)(a/b/c), 12(7)`)**
- **Census of India 2011 (`36` district demographic attributes)**
- **Survey of India (`35` polygons)**, **PMC/PCMC Urban Boundary**, **MSRDC Samruddhi Alignment (`17` interchanges)**, and **MSETCL/OSM Substations (`13` interactive spatial parcels in app layer; feeder headroom marked preliminary proxy)**.

## 4. Key Analytical Findings
- **Maharashtra District Disparities:** Mean Charging Gap Index (`CGI`) is **`98.2 / 100`** (`35%` EV/charger ratio, `25%` spatial density, `20%` per-capita, `20%` MoP policy deficit). Even top urban hubs exhibit acute pressure (**Pune CGI `90.4 / 100`** with `171,790` EVs across `38` indexed public points).
- **Pune `1 km × 1 km` Urban Micro-Grid (`607` clipped UTM Zone 43N cells):** Spanning **`516.18 km²` statutory municipal area** (`565.77 km²` UTM fishnet envelope), only **`10` cells (`1.65%`)** contain a station directly and **`30` cells (`4.94%`)** lie within `1 km` MoP reach, leaving **`577` cells (`95.06%`) unserved** against the FY 2029–30 target. Under a `1.32x` PMC road circuity model, **`293` cells (`48.3%`)** require **>5 km road travel** to reach the nearest indexed public charger.
- **Samruddhi Mahamarg Corridor:** Across the **`701.0 km`** statutory curved route (**`644.3 km`** WGS-84 geodetic alignment across 17 interchanges; `643.80 km` Haversine), **`0` operational chargers** are indexed directly on the mainline carriageway (`10` stations sit off-corridor within 20 km buffers, requiring interchange detours). Only **`9 / 33` (`27.3%`)** of 20-km evaluation segments meet proximity benchmarks, and **`0 / 7` (`0.0%`)** of 100-km blocks satisfy the `>=240 kW` heavy-duty specification.

## 5. Methodology Highlights & Engineering Honesty
- **Geodesy:** Uses conformal **UTM Zone 43N (`EPSG:32643`)** & **44N (`EPSG:32644`)** alongside WGS-84 ellipsoidal/Haversine calculations (`<0.04%` scale error), isolating Web Mercator (`EPSG:3857`) strictly to tile display.
- **Siting & Optimization:** Scores `23` preliminary parcels across 6 criteria (`25/20/15/15/15/10`) and allocates hubs using a **demand-saturated greedy MCLP heuristic** (`0.7 * marginal_EVs + 0.3 * 100 * MCDA`). Exhaustive combinatorial enumeration on $\binom{23}{5}=33,649$ and $\binom{23}{10}=1,144,066$ configurations produced an empirical **`0.00%` gap** on tested benchmarks; however, the greedy heuristic does not assert universal proof of global optimality across arbitrary datasets.
- **Forecasting & Energy Scenarios:** Because open VAHAN series cover only **4 annual milestones (`2021–2024`)** without monthly telemetry or out-of-time holdouts, forecasting relies on transparent **Parametric Multi-Segment CAGR** scenarios calibrated alongside short-series OLS curves (`Exponential R² = 0.9912`, `Linear R² = 0.9291` — descriptive trend fits, not guaranteed predictive accuracy). Applying `SEGMENT_SPECS` at `90%` charger efficiency projects **`1,466.40 MWh/day` gross public demand (2024)** and **`2,860.57 MWh/day` (`255.41 MW`) in 2027 Base**. Solar+BESS microgrid sizing (`120 kWp / 250 kWh @ 8.5% WACC`) estimates `₹8.70/kWh` LCOE with `7.2-year` payback (`140.3 tonnes CO2/yr`), while Samruddhi 1.2 MW freight MCS scenarios model `6,847 tonnes CO2/yr` diesel displacement.

## 6. Verification Evidence & Operational Pathway
Phase 11 validation confirmed **45/45** backend automated `pytest` tests, **95/95** live Vercel asset/route/API-rewrite checks, **13/13** live Chrome routes with zero console/network errors, **19/19** interactive workflows, and **84/84** zero-overflow responsive viewport checks (`1920×1080` down to `360×800`).

**Key Limitations & Pre-Deployment Path:** Live Vercel production operates as a **read-only Static Edge JSON deployment** (`dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa`); write uploads require the FastAPI service. Mapped substations represent spatial proxies lacking actual DisCom feeder headroom. Prior to civil tender issuance, formal **MSEDCL/MSETCL utility sanction (MoP Clause 4.2)**, field land-title verification, and live OCPP CPO uptime integration are required.
