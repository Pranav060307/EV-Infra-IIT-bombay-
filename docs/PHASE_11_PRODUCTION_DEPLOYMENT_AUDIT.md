# ChargeAtlas India — Phase 11 Production Deployment Audit

**Audit Date:** 2026-12-11  
**Project:** ChargeAtlas India  
**Production Domain:** `https://ev-infra-iit-bombay.vercel.app`  
**Vercel Project ID:** `prj_oCF2GLwcneS8XJgyJLGFROuOLNd1` (`ev-infra-iit-bombay`)

---

## 1. Git Repository Synchronization & Baseline

- **Local Branch:** `master` tracking `origin/master`
- **Local HEAD Commit:** `35273e1aae54711444d40571c8a677b51b587e9b` (`feat(phase10): government-grade UI/UX transformation, static parity & QA`)
- **Remote Tracking Commit (`origin/master`):** `35273e1aae54711444d40571c8a677b51b587e9b` (**100% synchronized**)
- **Working Tree Status:** Clean (`git status --short` returned zero modified or untracked files)
- **Baseline Recovery Tag/Branch Present:** `phase9-baseline-freeze` (`d72d37f`)

---

## 2. Vercel Deployment & Project Configuration Inspection

Executed `vercel ls --cwd frontend`, `vercel inspect https://ev-infra-iit-bombay.vercel.app --cwd frontend`, and `vercel project inspect ev-infra-iit-bombay`:

- **Active Production Deployment ID:** `dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa`
- **Deployment Status:** `● Ready` (Environment: `production`, Build Duration: ~`20s`)
- **Created Timestamp:** `2026-12-11` (Phase 11 Hardening & Parity Release)
- **Immutable Deployment URL:** `https://ev-infra-iit-bombay-5giqvpbu9-jadhavpranav880-5601.vercel.app`
- **Assigned Production Aliases:**
  - `https://ev-infra-iit-bombay.vercel.app`
  - `https://ev-infra-iit-bombay-jadhavpranav880-5601.vercel.app`
- **Configuration Finding (Non-Blocking Architectural Mismatch Noted):**
  - Vercel project `ev-infra-iit-bombay` lists Git integration pointing to `Pranav060307/ev-infra-iit-bombay` (branch `main`), whereas active codebase pushes go to `https://github.com/Pranav060307/EV-Infra-IIT-bombay-.git` (branch `master`). Consequently, Git pushes do not auto-trigger Vercel CI builds; deployments are executed explicitly via authenticated Vercel CLI (`vercel --cwd frontend --prod --yes`).

---

## 3. Asset Parity, SPA Fallback, Static Datasets & API Rewrites

Every deployed asset, SPA fallback route, static JSON/CSV file, and `/api/v1/*` rewrite was fetched directly over HTTPS from `https://ev-infra-iit-bombay.vercel.app` and compared against local build artifacts (`frontend/dist/` and `frontend/public/data/`):

### 3.1 HTML Entry & Asset Hash Match
- Live `GET /` references `/assets/index-D3Ekby3t.js` and `/assets/index-DpoITPky.css`, matching local `frontend/dist/assets/` identically (`matchesLocalJs: true`, `matchesLocalCss: true`).
- **22 / 22** compiled JS/CSS chunks returned **HTTP 200** with exact byte-size match (`sizeMismatches: []`) and `Cache-Control: public, max-age=31536000, immutable`.

### 3.2 SPA Direct Navigation & Refresh Fallback (`14 / 14 PASS`)
Tested HTTP GET directly against all application paths plus a synthetic 404 test path (`/`, `/national-map`, `/maharashtra`, `/districts/Pune`, `/districts/Gadchiroli`, `/pune-grid`, `/samruddhi-corridor`, `/route-planner`, `/forecasting`, `/site-recommendations`, `/grid-and-clean-energy`, `/data-management`, `/methodology`, `/non-existent-route-verify`):
- **Result:** **14 / 14** returned **HTTP 200**, `Content-Type: text/html; charset=utf-8`, `Cache-Control: public, max-age=0, must-revalidate`, serving the ChargeAtlas India application shell (`1,359` bytes) cleanly without 404 redirects.

### 3.3 Static Data & CSV Schema Resources (`26 / 26 PASS`)
- **22 / 22** `/data/*.json` snapshots returned **HTTP 200**, valid JSON payloads, `Cache-Control: public, max-age=86400, stale-while-revalidate=604800`, `Access-Control-Allow-Origin: *`, with **0 byte-size mismatches** against `frontend/public/data/`.
- **4 / 4** `/data/templates/*.csv` files (`candidate_locations_template.csv`, `charging_connectors_template.csv`, `charging_stations_template.csv`, `ev_registrations_template.csv`) returned **HTTP 200**, `Content-Type: text/csv; charset=utf-8`, exact local byte match.

### 3.4 Vercel API Rewrite Verification (`33 / 33 PASS`)
Every rewrite pattern declared in `frontend/vercel.json` (`/api/v1/gis/*`, `/api/v1/health`, `/api/v1/system-status`, `/api/v1/recommendations/*`, `/api/v1/forecasting/*`, `/api/v1/datasets/*`) was requested directly against production:
- **Result:** **33 / 33** returned **HTTP 200**, `Content-Type: application/json; charset=utf-8`, and parsed as valid JSON objects/arrays—confirming zero endpoints accidentally return Vercel HTML in HTTP 200 responses.
