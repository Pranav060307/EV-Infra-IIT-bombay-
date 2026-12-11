# ChargeAtlas India — Phase 12 Release Identity & Deployment Verification Report

**Audit Timestamp:** 2026-12-11 12:15 IST  
**Repository:** `https://github.com/Pranav060307/EV-Infra-IIT-bombay-`  
**Active Production Alias:** `https://ev-infra-iit-bombay.vercel.app`  
**Vercel Project ID:** `prj_oCF2GLwcneS8XJgyJLGFROuOLNd1` (`ev-infra-iit-bombay`)

---

## 1. Critical Phase 11 Commit Discrepancy Investigation & Resolution

Phase 11 documentation contained an internal commit mismatch:
- [`docs/PHASE_11_PRODUCTION_DEPLOYMENT_AUDIT.md`](../PHASE_11_PRODUCTION_DEPLOYMENT_AUDIT.md) (Section 1) listed HEAD `35273e1aae54711444d40571c8a677b51b587e9b`.
- [`docs/PHASE_11_FINAL_ACCEPTANCE_REPORT.md`](../PHASE_11_FINAL_ACCEPTANCE_REPORT.md) (Section 1) listed validated release commit `00afca0c98756279975bbc0c212ecc5273daa9f4`.
- Both cited production deployment `dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa`.

### Empirical Evidence Gathered in Phase 12 Audit

| Commit / Deployment Artifact | Timestamp (IST) | Verification Check | Finding |
|---|---|---|---|
| Commit `35273e1` | `2026-12-08 18:37:03` | `git show` & Vercel history | Phase 10 frontend release originally deployed as `dpl_2xVTs8S4uMJXgrEBQJr7v7mC3fH6`. |
| Deployment `dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa` | **`2026-12-11 11:38:28`** | `vercel inspect --cwd frontend` | Built from local `frontend/` directory **immediately after** Phase 11 code fixes (`MethodologyPage.jsx`, `ExecutiveDossierModal.jsx`, `cleanEnergyEngine.js`, `StatusStates.jsx`, `MaharashtraPage.jsx`) and local regression verification, **5 minutes before** Git commit `00afca0`. |
| Commit `00afca0` | `2026-12-11 11:43:32` | `git merge-base --is-ancestor 35273e1 00afca0` | **`00afca0` is a direct descendant of `35273e1` (`True`)**. Records all Phase 11 code fixes, backend auth hardening, updated pitch/Q&A guides, and Stage 1–8 audit reports. |
| Commit `739f1ba` (`master` / `origin/master` HEAD) | `2026-12-11 11:44:17` | `git diff 00afca0..739f1ba --stat` | Adds **only** `docs/PHASE_11_FINAL_ACCEPTANCE_REPORT.md` (90 lines). Zero modifications to `frontend/` or `backend/`. |

### Resolution Statement

1. **`00afca0` exists in the repository and is an exact descendant of `35273e1`.**
2. **Deployed Vercel build `dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa` corresponds to the `frontend/` codebase snapshot committed at `00afca0` (and unchanged in `739f1ba`), NOT the older `35273e1` snapshot.**
3. **Why `PHASE_11_PRODUCTION_DEPLOYMENT_AUDIT.md` differed:** Section 2 was updated during Stage 9 to cite `dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa` and `index-D3Ekby3t.js`, while Section 1 lines 13–14 retained the initial Stage 1 SHA (`35273e1`). Phase 11 reports are preserved unmodified per Phase 12 rules; this report formally documents the resolution.

---

## 2. Repository, Branch, Asset Parity & Vercel Configuration Status

- **Local & Remote Repository State (Before Phase 12 File Creation):**
  - Branch: `master` tracking `origin/master` (`739f1ba40685255d1650b57c32c5814761b5e309`), clean working tree prior to Phase 12 deliverables.
  - Recovery baseline branch preserved: `phase9-baseline-freeze` (`d72d37f`).
- **Production Entry & Asset Matching Check (`2026-12-11 12:13 IST`):**
  - Fetched live `GET https://ev-infra-iit-bombay.vercel.app/` directly:
    - `<script type="module" crossorigin src="/assets/index-D3Ekby3t.js">`
    - `<link rel="stylesheet" crossorigin href="/assets/index-DpoITPky.css">`
    - Matches local `D:\EV Infra\frontend\dist\assets\` compiled from `00afca0` **byte-for-byte**.
  - Production aliases verified active:
    - `https://ev-infra-iit-bombay.vercel.app` → `dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa` (`● Ready`)
    - `https://ev-infra-iit-bombay-jadhavpranav880-5601.vercel.app` → `dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa` (`● Ready`)
- **Known Vercel Git Integration Mismatch (Maintained Safely Unchanged):**
  - Vercel project settings reference GitHub link `Pranav060307/ev-infra-iit-bombay` (`main`), whereas this repository uses `Pranav060307/EV-Infra-IIT-bombay-` (`master`).
  - Therefore, automated Git push deploys remain inactive; verified production deployments execute cleanly via `vercel --cwd frontend --prod --yes`. No project settings were altered during Phase 12.

**RELEASE IDENTITY STATUS:** **VERIFIED MATCH (`00afca0` / `739f1ba` ↔ `dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa`)**
