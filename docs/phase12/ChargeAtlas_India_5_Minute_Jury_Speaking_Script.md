# ChargeAtlas India — 5-Minute Jury Speaking Script

**Target Duration:** 5 Minutes (`300 seconds`) across 12 Slides  
**Spoken Word Count:** ~600 words (at a clear 120 words/minute presentation pace)  
**Presenter:** Team SuperNova, Sanjivani University

---

## Emergency Condensed Opening (Use if Jury Cuts Time to 3 Minutes)

> "Good morning, respected jury. We are Team SuperNova from Sanjivani University, presenting **ChargeAtlas India**. Consumer EV maps tell drivers *where* a plug is today. Planners still cannot answer *where public capital is missing tomorrow*. Using verified VAHAN 4 and BEE EV Yatra datasets across Maharashtra's 886,752 EVs, ChargeAtlas quantifies a `9,237:1` statewide charger ratio, maps `293` severe driving deserts across Pune's `1 km²` micro-grid, exposes **zero mainline chargers** along the 701 km Samruddhi corridor, and ranks `23` candidate locations transparently while keeping all grid proxies, four-year trend fits, and greedy optimization heuristics strictly disclosed. Let us walk you directly through our evidence."

---

## Full 5-Minute Slide-by-Slide Spoken Script

### Slide 1 — Title (`0:00 – 0:20` | 20 sec)
> "Respected jury members, good afternoon. I am Pranav Jadhav from Team SuperNova, Sanjivani University. Today we present **ChargeAtlas India**—an evidence-led geospatial planning platform built for the EV Infrastructure Map India Challenge."

### Slide 2 — The Problem (`0:20 – 0:50` | 30 sec)
> **[Transition: Why does existing mapping fall short?]**  
> "Maharashtra has **886,752 registered electric vehicles**, yet our audited Bureau of Energy Efficiency index captures only **25 public charging hubs—96 charging points**—yielding a statewide ratio of **9,237 EVs per public point**. Twenty-four of thirty-six revenue districts show zero indexed public hubs. Of course, private home and captive depot chargers exist outside public directories, yet planners currently lack a district, neighborhood, and corridor lens linking fleet demand directly to statutory benchmarks."

### Slide 3 — Our Solution (`0:50 – 1:15` | 25 sec)
> **[Transition: So how does ChargeAtlas India bridge that gap?]**  
> "Consumer apps help a driver locate an occupied plug ten minutes away. ChargeAtlas India serves state transport planners, urban corporations, highway authorities, and charge point operators. Our workflow moves end-to-end from official data acquisition and schema validation through Dual-UTM spatial modeling into transparent site prioritization."

### Slide 4 — Data Foundation & Trust (`1:15 – 1:40` | 25 sec)
> **[Transition: First, our evidence standard.]**  
> "Every number on screen is tagged by epistemic status: Observed records from **MoRTH VAHAN 4** and **BEE EV Yatra**, official policy norms from the **Ministry of Power's September 2024 Guidelines**, administrative polygons from **Survey of India and PMC**, and **Census 2011** baselines. Where feeder data is unavailable—such as DisCom transformer headroom—we label it explicitly as an unverified proxy rather than presenting guesses as fact."

### Slide 5 — Maharashtra District Intelligence (`1:40 – 2:10` | 30 sec)
> **[Transition: Turning to statewide visibility across 36 districts.]**  
> "Notice how we join **35 Survey of India polygons** cleanly with **36 VAHAN revenue districts** by splitting Mumbai registrations spatially. Our normalized **Charging Gap Index** combines EV-to-charger ratios, spatial density, per-capita access, and Ministry of Power targets. Statewide mean CGI is **98.2 out of 100**; even Pune scores **90.4** because **38 public points** serve over **171,000 EVs**."

### Slide 6 — Pune 1 km² Urban Accessibility (`2:10 – 2:45` | 35 sec)
> **[Transition: Zooming inside Pune's municipal boundary.]**  
> "Under MoP Clause 11(1)(a), urban areas target one station per **1 km × 1 km** grid cell by 2030. Across Pune's **607 clipped UTM Zone 43N cells**—covering **516.18 km²** statutory area and **565.77 km²** polygon union—just **10 cells (`1.65%`)** contain a station directly, and **30 cells (`4.94%`)** fall within one-kilometer Euclidean reach, leaving **577 cells unserved**. Applying a **1.32× urban road circuity multiplier**, **293 cells (`48.3%`)** sit more than **5 kilometers** by road from the nearest indexed hub."

### Slide 7 — Samruddhi Mahamarg Corridor (`2:45 – 3:15` | 30 sec)
> **[Transition: Next, intercity corridor continuity.]**  
> "Along the **701 km statutory** Samruddhi Mahamarg alignment—**644.3 km geodetic trace** across 17 interchanges—we find **zero indexed public chargers directly on the mainline carriageway**. While **10 stations** appear inside off-corridor 20 km buffers, only **9 of 33 (`27.3%`)** twenty-kilometer segments meet spacing proximity, and **0%** meet Clause 11(1)(c)'s **240 kW** heavy-duty fast-charging norm."

### Slide 8 — Optimization & Solar+BESS Economics (`3:15 – 3:45` | 30 sec)
> **[Transition: Where should new hubs go first?]**  
> "Our engine scores **23 candidate parcels** across six transparent MCDA criteria, then selects hubs using a **demand-saturated greedy MCLP heuristic**. We do not claim a universal MILP optimality proof; however, exhaustive brute-force checks across all 33,649 five-site and 1.14 million ten-site combinations showed a **0.00% empirical gap** on tested benchmarks. Paired Solar+BESS sizing at an **8.5% WACC** models peak-shifted green energy at **₹8.70/kWh** with a **7.2-year payback**."

### Slide 9 — Demand Trends & Energy Scenarios (`3:45 – 4:10` | 25 sec)
> **[Transition: Turning to fleet growth and energy planning.]**  
> "Because public VAHAN exports provide only **four annual points (2021–2024)** without monthly telemetry or out-of-time validation, we deliberately avoid black-box SARIMA claims. Instead, we show **Parametric CAGR scenarios** alongside short historical OLS fits—clearly separating assumptions like our segment-weighted `SEGMENT_SPECS` at **90% charger efficiency** yielding **1,466 MWh/day (2024)** and **2,861 MWh/day in a 2027 Base scenario**."

### Slide 10 — Engineering Architecture (`4:10 – 4:30` | 20 sec)
> **[Transition: How the software operates cleanly in production.]**  
> "Our live deployment on Vercel uses a lightweight code-split React and MapLibre SPA backed by Edge JSON rewrites (`Backend` data-upload mutations run strictly in local FastAPI+SQLite/PostGIS mode; production remains read-only for data safety)."

### Slide 11 — Validation & Honest Boundaries (`4:30 – 4:48` | 18 sec)
> **[Transition: Every module was stress-tested in Phase 11.]**  
> "We executed **45/45 backend tests**, **13/13 live production routes**, **84/84 responsive viewport checks**, and **95/95 deployment checks** with zero console or network errors. At the same time, real-world field surveys, DisCom SCADA headroom confirmation, and utility sanctions under MoP Clause 4.2 remain essential before physical construction."

### Slide 12 — Conclusion (`4:48 – 5:00` | 12 sec)
> **[Closing Statement:]**  
> "ChargeAtlas India turns fragmented vehicle and station directories into an auditable, transparent spatial decision tool ready for urban authorities and highway planners. Thank you—we welcome your technical questions."
