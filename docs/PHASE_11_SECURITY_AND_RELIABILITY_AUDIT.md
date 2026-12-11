# ChargeAtlas India — Phase 11 Security & Reliability Audit

**Audit Date:** 2026-12-11  
**Scope:** Deployed Frontend (`https://ev-infra-iit-bombay.vercel.app`), Build Artifacts (`frontend/dist/`), Environment Hygiene, FastAPI Backend Configuration (`backend/app/`), Upload Validation, CORS, and Vercel Edge Rules.

---

## 1. Exposed Credentials & Environment Variable Hygiene

- **Frontend Environment Inspection:**
  - `frontend/.env.development`: Contains public dev API base override (`VITE_API_URL`, 28 chars). Excluded from Vercel production builds (`isStaticRuntime = true` on non-localhost hosts).
  - `frontend/.env.local`: Stores `VERCEL_OIDC_TOKEN` locally for CLI workflow; excluded from Git via `.gitignore` (`.env.*`) and **does not carry the `VITE_` prefix**, ensuring Vite never embeds it into client bundles.
  - **Compiled JS Scan (`frontend/dist/assets/*.js`):** Scanned all generated chunks for `VERCEL_OIDC`, `SECRET_KEY`, `ADMIN_API_KEY`, `Admin@2026`, or `postgres://`: **0 credentials found**.
- **Backend Environment & Fallbacks (`backend/app/core/config.py`):**
  - `.gitignore` strictly excludes `.env`, `backend/.env`, `*.db`, `*.sqlite3`, `data/staging/*`.
  - **Audit Notice:** `config.py` includes development default fallback values (`SECRET_KEY`, `ADMIN_API_KEY`, `DB_PASSWORD`, `DEBUG=True`) and `main.py` seeds default development evaluator account only when running against local DB if missing. **Production Rule:** Live FastAPI container deployments MUST inject non-default secrets and set `APP_ENV=production` / `DEBUG=False`. Note that **current Vercel production deploys strictly static JSON Edge files with no public FastAPI/DB server exposed**.

---

## 2. Authentication & Access Control Hardening

- **Privilege Escalation Fix Applied (`backend/app/api/v1/endpoints/auth.py`):**
  - **Finding Caught in Stage 5:** Public `POST /api/v1/auth/register` previously allowed self-assigning `"role": "admin"` in unauthenticated JSON signup payloads, and `POST /api/v1/auth/seed-demo-users` lacked an environment guard.
  - **Remediation Implemented & Tested:**
    - Updated `register()` to reject `"role": "admin"` requests with **`HTTP 403 Forbidden`** (`Public self-registration cannot assign administrator privileges`), allowing `"viewer"` and `"analyst"` evaluation accounts safely.
    - Guarded `seed_demo_users()` so `settings.APP_ENV == "production"` raises **`HTTP 403 Forbidden`**.
    - Added automated regression assertion inside `backend/tests/test_security_and_auth.py::test_auth_registration_and_login_flow` and verified **15 / 15** backend security/pipeline tests pass.
- **Cryptography & Headers Verified (`security.py`, `main.py`):**
  - Passwords hashed via NIST-aligned `PBKDF2-HMAC-SHA256` (`100,000` iterations, 16-byte random salt, constant-time `hmac.compare_digest`).
  - JWT signatures strictly validated (`HS256` + `exp` check; tampered signatures rejected).
  - Security headers verified across responses: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection: 1; mode=block`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.

---

## 3. CORS, Input Validation, File Upload & Rate Limiting

- **CORS (`backend/app/main.py`):** Configured explicitly to allow-listed dev origins (`localhost:5173`, `127.0.0.1:5173`, `localhost:3000`, `localhost:80`) and private LAN regexes (`ALLOW_CREDENTIALS=True`) rather than wildcard `*` origins on API mutations.
- **File Upload Restrictions (`backend/app/api/v1/endpoints/datasets.py`):**
  - Path traversal neutralized via `os.path.basename(file.filename)`.
  - Strict extension allow-list (`.csv`, `.xlsx`, `.xls`, `.geojson`, `.json`), rejecting executables (`.exe` → `HTTP 400`).
  - Empty upload rejection (`HTTP 400`) and hard `15 MB` cap (`HTTP 413`).
- **Rate Limiting (`main.py`):**
  - Sliding-window in-memory limiter (`180` req/min/IP) active on `/api/v1/auth*` endpoints (`HTTP 429`).
  - **Known Limitation:** In-memory `defaultdict(list)` applies per worker process rather than shared Redis state across multi-worker pods and assumes direct client socket IP unless trusted reverse-proxy `X-Forwarded-For` middleware is added.
- **Global Error Handling (`main.py` & `ErrorBoundary.jsx`):**
  - Unhandled backend exceptions return sanitized `HTTP 500` JSON without leaking Python tracebacks to clients.
  - Frontend React errors render structured recovery UI (`ErrorBoundary.jsx` + `ErrorState`) without masking missing datasets as valid zero metrics.

---

## 4. Database Reliability & Vercel Static Edge Behavior

- **Dual-Mode Database Safety (`database.py`, `api.js`):**
  - Local backend auto-detects PostgreSQL/PostGIS vs SQLite cleanly and persists test uploads without corrupting baseline tables (`test_09_failed_import_does_not_corrupt_existing_data` passes).
  - Production Vercel deployment (`frontend/vercel.json`) enforces strict non-HTML rewrite isolation (`/((?!api/|data/|assets/).*)` → `/index.html`, `/api/v1/*` → `/data/*.json`), with live HTTP verification confirming zero unintended HTML leakages across all 33 API routes.
  - On read-only Static Edge deployments, Data Management mutations cleanly disable and display an explicit read-only mode banner (`backendLive === false`).
