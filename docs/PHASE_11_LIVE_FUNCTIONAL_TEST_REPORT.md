# ChargeAtlas India — Phase 11 Live Functional Test Report

**Audit Date:** 2026-12-11  
**Target Domain:** `https://ev-infra-iit-bombay.vercel.app` (Live Vercel Production)  
**Test Harness:** Headless Google Chrome DevTools Protocol (`Emulation`, `Page`, `Runtime`, `Network`), JavaScript enabled

---

## 1. Full Route & Browser Refresh Verification (`13 / 13 PASS`)

Every route was loaded directly via full URL navigation and reloaded (`Page.reload`) on `https://ev-infra-iit-bombay.vercel.app`:

| Route | Heading Rendered (`h1` / `h2`) | Direct Load | Refresh OK | Canvas / Charts | Broken Assets / Console / JS Errors | Result |
|---|---|---|---|---|---|---|
| `/` | Executive Infrastructure Overview | Pass (3,463 chars) | Pass | 8 Recharts SVGs | 0 | **PASS** |
| `/national-map` | National & Regional EV Infrastructure Map | Pass (3,797 chars) | Pass | MapLibre GL `<canvas>` | 0 | **PASS** |
| `/maharashtra` | Maharashtra District Charging Gap Analysis | Pass (6,476 chars) | Pass | MapLibre GL `<canvas>` | 0 | **PASS** |
| `/districts/Pune` | Pune District Infrastructure Profile | Pass (3,664 chars) | Pass | MapLibre GL `<canvas>` | 0 | **PASS** |
| `/pune-grid` | Pune Urban 1 km × 1 km Micro-Grid Analysis | Pass (3,070 chars) | Pass | MapLibre GL `<canvas>` | 0 | **PASS** |
| `/samruddhi-corridor` | Samruddhi Mahamarg Corridor Audit | Pass (6,160 chars) | Pass | MapLibre GL `<canvas>` | 0 | **PASS** |
| `/route-planner` | Highway EV Trip, Elevation & Charging Simulator | Pass (3,534 chars) | Pass | Recharts SVG Profile | 0 | **PASS** |
| `/forecasting` | EV Demand & Capacity Forecasting | Pass (2,689 chars) | Pass | Recharts SVG Trajectory | 0 | **PASS** |
| `/site-recommendations` | Smart Charging Site Recommendation & MCLP Engine | Pass (5,537 chars) | Pass | MapLibre GL `<canvas>` | 0 | **PASS** |
| `/grid-and-clean-energy` | Grid Impact, Clean Energy & Station Queueing Modeler | Pass (1,989 chars) | Pass | 4 Analytical Sub-Engines | 0 | **PASS** |
| `/data-management` | Data Pipeline & Authenticity Governance | Pass (4,765 chars) | Pass | Trust Table + Audit Cards | 0 | **PASS** |
| `/methodology` | Technical Methodology, Geodesy & Statutory Specifications | Pass (6,906 chars) | Pass | Equation & Spec Tables | 0 | **PASS** |
| `/non-existent-route-verify` | Module or Extent Not Found | Pass (1,117 chars) | Pass | 404 Guard Card | 0 | **PASS** |

- **Zero Console Errors**, **Zero Uncaught JS Exceptions**, **Zero Failed Production Network Requests**, **Zero Broken Images (`naturalWidth === 0`)**, and **Zero `NaN` / `undefined` / `£` artifacts** across all 13 routes.

---

## 2. Interactive Workflow Verification (`19 / 19 Executed & Verified`)

| Control / Feature | Action Executed on Live Site | Verified Outcome | Status |
|---|---|---|---|
| Sidebar Navigation | Clicked `Pune 1 km² Grid` in `<aside>` rail | Navigated cleanly to `/pune-grid` | **PASS** |
| Mobile Navigation Drawer | Opened hamburger toggle at `390×844` → clicked `Data Management` | Drawer translated (`left >= 0`), routed to `/data-management` & closed | **PASS** |
| Light / Dark Theme Toggle | Clicked `button[aria-label="Toggle visual theme"]` twice | `html.dark` toggled to `true` then cleanly back to light | **PASS** |
| Global Header Search | Entered `Nagpur` → clicked autocomplete result | Routed cleanly to `/districts/Nagpur` | **PASS** |
| Grid & Candidate Filters | Toggled `Deficit` filter on `/pune-grid` | Displayed cell indicator updated (`Showing 607 cells` → `Showing 597 cells`) | **PASS** |
| Multi-Tab Switching | Tested `Scenarios` & `Sensitivity` (`/site-recommendations`), `Solar` / `V2G` / `Freight` (`/grid-and-clean-energy`) | All panels rendered distinct calculations with zero exceptions | **PASS** |
| Trust Provenance Modal | Clicked Trust table row on `/data-management` → pressed `Escape` | `[role="dialog"]` metadata sheet opened cleanly and closed on `Escape` | **PASS** |
| Dropdowns | Switched `Executive Dossier` district dropdown (`Pune` → `Jalgaon`); Forecasting scenario dropdown | Dossier heading updated (`Decision Report — Jalgaon`); Scenario Fleet recalculated | **PASS** |
| Charts | Inspected SVG surfaces on Overview, Forecasting, Highway Simulator | All Recharts SVG layers rendered cleanly without clipping | **PASS** |
| Map Controls & Basemap | Zoomed in on `/pune-grid` & switched basemap `Light Canvas` → `Street / OSM` | Active basemap button label updated cleanly to `Street / OSM` | **PASS** |
| Map Layers | Verified `3` layer toggle checkboxes on `/samruddhi-corridor` and toggled buffer overlay | Layer state toggled cleanly without map crash | **PASS** |
| District Selection | Clicked `Nagpur` row in Maharashtra district table + tuned CGI weights | District inspector updated cleanly and opened CGI weight sliders | **PASS** |
| Grid-Cell Selection | Verified inspector panel rendering `PUN-GRID-0001` & cell details on `/pune-grid` | Cell area, distance method, and gap score displayed | **PASS** |
| Forecasting Controls | Toggled Horizon `2027` → `2030` + Scenario `BASE` → `AGGRESSIVE` | `SCENARIO FLEET` transitioned cleanly from `1,854,582` to `6,203,677` | **PASS** |
| MCLP & Optimization Controls | Clicked `Solve MCLP` on `/site-recommendations` | Executed spatial heuristic cleanly with zero `NaN` | **PASS** |
| Corridor Scenarios | Switched `Samruddhi` → `Mumbai-Pune` on `/route-planner` | Simulated span updated from `644.3 km` to `94.5 km` with corridor detour profile | **PASS** |
| CSV Downloads & Exports | Verified `Export CSV` control on `/maharashtra` & HTTP 200 on all 4 `/data/templates/*.csv` | All 4 CSV template downloads returned `HTTP 200` with `text/csv` | **PASS** |
| Jury Presentation Mode | Started `Jury Tour` → clicked `Next` → pressed `Escape` | Step tour transitioned `/` → `/maharashtra` and exited cleanly | **PASS** |
| Executive Dossier Print | Verified `Print / Save PDF` button present & interactive inside `ExecutiveDossierModal` | Print control active inside whitepaper modal | **PASS** |
