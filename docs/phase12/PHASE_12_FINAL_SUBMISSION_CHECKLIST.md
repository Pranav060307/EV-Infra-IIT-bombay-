# ChargeAtlas India — Phase 12 Final Submission Checklist

**Competition:** IIT Bombay Techfest 2026–27 — EV Infrastructure Map India Challenge  
**Verification Date:** 2026-12-11  
**Target Directory:** `D:\EV Infra\docs\phase12\`

---

| # | Submission & Quality Gate | Verification Criteria | Verified Outcome | Status |
|---|---|---|---|---|
| 1 | **PowerPoint Deck Integrity** | Opens cleanly via `python-pptx` AND Microsoft PowerPoint COM (`POWERPNT.EXE`), 10–12 slides, non-empty | 12 slides (`13.333×7.5 in`), 3 native charts, 2 tables, 7 Retina PNGs opened & exported cleanly | **PASS** |
| 2 | **Slide Visual Inspection & Zero Clipping** | Exported PNG images inspected visually for overlap, overflowing text frames, aspect distortion, legibility | All 12 exported `1920×1080` slide PNGs inspected visually; 6 layout adjustments applied, rebuilt & re-verified | **PASS** |
| 3 | **Data Parity Across All Deliverables** | EV total (`886,752`), BEE hubs/points (`25 / 96`), Pune (`607`, `30 <=1km`, `293 >5km`), Samruddhi (`701 / 644.3`, `9/33`), Solar (`₹8.70/kWh`), MCLP (`greedy`, `0.00%` tested gap) match across PPTX, script, defence & exec brief | Audited programmatically via `validate_phase12_pptx.py` across PPTX & all Phase 12 Markdown files | **PASS** |
| 4 | **Sources & Provenance Attribution** | Every metric classified by epistemic type (`Official`, `Observed`, `Calculated`, `Modelled`, `Preliminary Proxy`, `Scenario`) with baseline periods | Citations included on slides, Evidence Register, Executive Brief & Script | **PASS** |
| 5 | **5-Minute Speaking Script Timing** | Target 550–650 spoken words (~5:00 delivery), includes emergency opening, slide transitions & honest limits | Spoken body verified programmatically: **627 spoken words** (~5.02 min @ 125 wpm) | **PASS** |
| 6 | **Technical Architecture Accuracy** | Architecture diagram reflects actual Vercel static read-only prod vs local FastAPI backend cleanly | Diagram verified against `vercel.json`, `api.js` & `backend/app/` | **PASS** |
| 7 | **Jury Defence Completeness** | >= 25 difficult Q&As + "Questions the Jury May Use to Challenge Our Claims" with code/evidence accuracy | **31 Q&As** total (`26` core technical questions + `5` tough jury challenge defences) | **PASS** |
| 8 | **Live Demo Plan & Backup Captures** | Exact 10-step production click path (no fake mutations) + genuine high-DPI screenshots in `docs/phase12/demo/` | 9 genuine live Retina (`2880×1800`) PNGs captured from `https://ev-infra-iit-bombay.vercel.app` & visually inspected | **PASS** |
| 9 | **Release Identity Resolution** | Explains Phase 11 `35273e1` vs `00afca0` vs `739f1ba` & `dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa` | Documented cleanly in `PHASE_12_RELEASE_IDENTITY_REPORT.md` | **PASS** |
| 10 | **Production Accessibility & Assets** | `https://ev-infra-iit-bombay.vercel.app/` serves live `dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa` (`index-D3Ekby3t.js`) | Verified directly via Vercel inspect, HTTPS & Chromium captures | **PASS** |
| 11 | **Credential & Claim Hygiene** | Zero `.env` secrets, zero tokens/passwords, zero fabricated partnerships, govt approvals, or field telemetry | Scanned across all Phase 12 outputs (`0` alerts); stale numbers strictly disclosed as retired/non-active | **PASS** |
| 12 | **Git Cleanliness & Repository Delivery** | No temporary browser profiles or uncommitted stray files staged; Phase 12 commit clean on `master` | Cleanly staged `docs/phase12/` only; pushed directly to `origin/master` | **PASS** |
