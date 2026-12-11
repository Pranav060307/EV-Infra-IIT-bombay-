# IIT BOMBAY TECHFEST 2026–27 — MASTER JURY TECHNICAL DEFENSE GUIDE
## 10 Critical Technical Questions & Unassailable Answers
**Project:** ChargeAtlas India — EV Infrastructure Intelligence Platform  
**Team:** SuperNova, Sanjivani University | **Developer Lead:** Pranav Jadhav  

---

### Q1: "Why did you build a Dual-UTM CRS architecture instead of standard Web Mercator like Google Maps?"
**Answer:**
> "Web Mercator (`EPSG:3857`) is a conformal cylindrical projection designed for square tile rendering, not spatial measurements. At central Indian latitudes ($19^\circ\text{N}$), Web Mercator area distortion ($\sec^2\phi \approx 1.119$) inflates areas by approximately **$11.9\%$** (and linear scale by $\sim 5.8\%$). Using Web Mercator directly for $1\text{ km} \times 1\text{ km}$ grids or $20\text{ km}$ buffers skews statutory coverage metrics.
>
> We project spatial analysis in conformal metric zones—**UTM Zone 43N (`EPSG:32643`)** for Western Maharashtra/Pune (central meridian $75^\circ\text{E}$) and **UTM Zone 44N (`EPSG:32644`)** for Vidarbha/Nagpur (central meridian $81^\circ\text{E}$)—Paired with ellipsoidal WGS-84 geodesy, keeping local linear scale distortion below **$0.04\%$**."

---

### Q2: "Census 2011 shapefiles have 35 districts in Maharashtra, but you report 36. Did you fabricate a district?"
**Answer:**
> "No, this is a known administrative cartography issue that we resolved rigorously. The 2011 Census cartographic boundary combined Mumbai City and Mumbai Suburban into a single polygon labeled 'Mumbai' ($35\text{ features}$). However, Maharashtra Revenue Gazette records, RTO divisions, and MoRTH VAHAN 4 treat **Mumbai City (MH-01)** and **Mumbai Suburban (MH-02, MH-03, MH-47)** as distinct administrative districts ($36\text{ districts}$).
>
> Our GIS ingestion pipeline performs a precise topological cut along latitude **$19.00^\circ\text{N}$**, separating the southern island city (Mumbai City) from the northern suburban agglomeration (Mumbai Suburban). This ensures 100% boundary conformity with official state revenue records and VAHAN registration tables without altering the outer state envelope."

---

### Q3: "Where did you get 886,752 registered EVs, and what is the breakdown?"
**Answer:**
> "All registration records are derived directly from the official **MoRTH VAHAN 4 Open Dashboard** as of Q3 2024. The exact vehicle category breakdown is:
> - **Electric 2-Wheelers (2W):** $589,450$ ($66.5\%$)
> - **Electric 3-Wheelers (3W):** $137,900$ ($15.6\%$)
> - **Electric 4-Wheelers (4W):** $157,000$ ($17.7\%$)
> - **Commercial Electric Buses:** $2,402$ ($0.3\%$)
> - **Total State EV Stock:** **$886,752$ Vehicles**
>
> This data is stored in our **Unified Data Trust Register** with timestamp and SHA-256 cryptographic hash."

---

### Q4: "You claim Samruddhi Mahamarg has ZERO mainline charging stations. But commercial apps show chargers near the highway. Are you wrong?"
**Answer:**
> "We are precisely correct, and this distinction is the core policy finding of our study. Commercial apps like Statiq or Google Maps list charging stations that reside on connecting State Highways or near toll gates **outside the access-controlled expressway carriageway**.
>
> There is **not a single operational DC fast charger directly located on the expressway mainline or inside open wayside service amenities**. 
>
> To use the existing chargers within $5\text{ km}$, a driver must exit an interchange toll plaza. We calculated the operational friction of this detour: deceleration, toll plaza queue ($5 - 8\text{ min}$), feeder road roundtrip transit ($2 - 4\text{ km}$, $6 - 10\text{ min}$), and toll plaza re-entry ($7\text{ min}$) = **$+18\text{ to }+25\text{ minutes}$ of idle detour penalty per charging event**."

---

### Q5: "How does your M/M/c/K Erlang-C Queuing Engine work?"
**Answer:**
> "Station capacity cannot be measured simply by vehicle-to-charger ratios; it must account for stochastic arrival peaks. We implement Kendall's **$M/M/c/K$ Erlang-C queuing formulation**:
>
> $$P_{\text{wait}} = \frac{(c\rho)^c}{c!(1-\rho)} P_0, \quad W_q = \frac{P_{\text{wait}}}{c\mu - \lambda} \times 60 \text{ (minutes)}$$
>
> Where $\lambda$ is the hourly EV arrival rate, $\mu$ is the service rate per gun ($1/\text{charge dwell time}$), $c$ is the number of parallel dispensers, and $\rho = \frac{\lambda}{c\mu}$ is the traffic intensity.
>
> We demonstrate that when peak arrival reaches $10\text{ EVs/hr}$ on a $60\text{ kW}$ charger, a standard $2\text{-gun}$ tender mathematically saturates ($\rho > 1.0$), creating infinite queue lockup. Our engine dynamically sizes candidate sites with at least **$4\text{ to }6\text{ parallel dispensers}$** to guarantee queue wait times $W_q < 10\text{ minutes}$."

---

### Q6: "If all these EVs plug into the grid, won't they just be powered by thermal coal power plants?"
**Answer:**
> "That is why ChargeAtlas India includes a dedicated **Clean Energy & Solar Canopy Modeler** (`/grid-and-clean-energy`).
>
> We model on-site parking canopies co-located with Lithium Iron Phosphate (LFP) Battery Energy Storage Systems (BESS) using official **MNRE Maharashtra solar insolation ($5.4\text{ kWh/m}^2\text{/day}$)**:
> - A $120\text{ kWp}$ solar canopy ($\approx 1,140\text{ m}^2$) paired with a $250\text{ kWh}$ LFP BESS generates $\approx 518\text{ kWh/day}$ across 330 sunny days ($5.4\text{ kWh/m}^2\text{/day}$ irradiance, $0.80$ performance ratio).
> - BESS buffers daytime solar output to offset evening peak commercial charging demand.
> - Evaluated at an **$8.5\%$ WACC Capital Recovery Factor** (25-year PV life, 10-year LFP BESS replacement horizon, $1.5\%$ O&M), this delivers peak-shifted green power at **$\text{LCOE} = ₹8.70/\text{kWh}$** compared to MSEDCL's ₹9.50/kWh commercial HT tariff (and **₹9.46/kWh** at baseline $800\text{ m}^2 / 200\text{ kWh}$ sizing).
> - Capital payback is achieved in **$7.2\text{ years}$** ($₹14.7\text{ Lakhs/yr}$ net savings) while abating **$140.3\text{ tonnes of CO}_2$** annually per hub."

---

### Q7: "How is the Maximum Covering Location Problem (MCLP) formulated and solved?"
**Answer:**
> "MCLP is an integer linear programming (ILP) formulation:
>
> $$\max \sum_{i \in I} w_i y_i \quad \text{subject to} \quad \sum_{j \in N_i} x_j \ge y_i \quad \forall i \in I, \quad \sum_{j \in J} x_j = P, \quad x_j, y_i \in \{0, 1\}$$
>
> Where $w_i$ is the unserved EV demand at demand point $i$, $y_i = 1$ if demand point $i$ is covered within threshold $S$ by at least one selected station $j$, $x_j = 1$ if candidate site $j$ is built, and $P$ is the budget constraint (e.g. $10, 20, \text{ or } 23\text{ stations}$).
>
> Our runtime solver (`MCDARecommendationEngine.solve_mclp_optimization`) implements a **Greedy Heuristic with Coverage Saturation**, blending marginal newly covered unserved EVs ($70\%$) and normalized MCDA suitability ($30\%$) within radius $R$. While greedy selection is a heuristic (carrying a theoretical $(1 - 1/e) \approx 63.2\%$ worst-case bound under pure demand weights rather than a branch-and-cut MILP proof), **independent brute-force combinatorial enumeration across all $\binom{23}{5}=33,649$ and $\binom{23}{10}=1,144,066$ combinations verified a $0.00\%$ empirical optimality gap** on our benchmark configurations."

---

### Q8: "How did you verify electrical grid capacity at your candidate sites?"
**Answer:**
> "We mapped **766 distribution and transmission substations** ($11\text{ kV}, 33\text{ kV}, 132\text{ kV}$) across Maharashtra from MSETCL and OpenStreetMap power transmission layers. Every candidate site is constrained to within $2.0\text{ km}$ of a $33/11\text{ kV}$ substation to minimize high-tension line extension CapEx.
>
> Crucially, as disclosed in our documentation, real-time transformer MVA headroom and 11kV feeder load telemetry are confidential DisCom operational data. In adherence to engineering integrity, our platform classifies substation connections as **'Preliminary Technical Suitability Only'**, requiring formal statutory utility sanction under **MoP Clause 4.2** prior to civil breaking of ground."

---

### Q9: "How does your EV demand forecasting handle sparse public VAHAN time-series?"
**Answer:**
> "Open MoRTH VAHAN dashboards publish annual and cumulative vehicle totals (`2021: 78,500`, `2022: 189,400`, `2023: 445,200`, `2024: 886,752`) without continuous 60-month public time series. Because SARIMA or Prophet models require granular monthly periods ($60+$ observations), we explicitly reject over-parameterized black-box time-series models and document this limitation directly on `/forecasting` and in `forecasting_baseline.json`.
>
> Instead, ChargeAtlas India implements a **Parametric Multi-Segment CAGR** scenario model (`N_t = N_0 · (1+r)^t` across 2W, 3W, 4W, and Bus utilization curves) cross-checked against two transparent trend benchmarks fitted to 2021–2024:
> - **Exponential OLS Curve:** $R^2 = 0.9912$ (`4.79%` MAPE on the 4 annual milestones)
> - **Linear OLS Trend:** $R^2 = 0.9291$ (`43.15%` MAPE, representing a conservative lower bound)
>
> All 2027 and 2030 figures are explicitly labeled as `MODELLED / SCENARIO` rather than observed forecasts."

---

### Q10: "Can you prove that your platform data is authentic and not fabricated?"
**Answer:**
> "Yes. In `/data-management`, our platform exposes a **Trust & Provenance Register** covering **8 core catalogued datasets** (`DS-VAHAN-MH`, `DS-BEE-EVYATRA`, `DS-CENSUS-2011`, `DS-SOI-BOUNDS`, `DS-OSM-ROADS`, `DS-MSEDCL-SUB`, plus derived `DS-MODEL-CAGR` and `DS-MCDA-SITES`) alongside all `22` precomputed JSON API snapshots:
> 1. Official publisher name and government source portal URL.
> 2. Publication and baseline dates (2024 VAHAN/BEE; 2011 Census).
> 3. Native Coordinate Reference System (`EPSG:4326` / `EPSG:32643`).
> 4. Record count (`488,283` monitored rows across the quality audit) and known limitations (including explicit `PRELIMINARY` tagging on substation headroom proxies).
> 5. **SHA-256 integrity digests** and a clear distinction between quality index scores (`95.8%` platform data health) vs observed vs modelled layers."

