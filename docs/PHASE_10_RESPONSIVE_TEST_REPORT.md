# ChargeAtlas India — Phase 10 Responsive Test Report

**Project:** ChargeAtlas India  
**Test Date:** 2026-12-08  
**Method:** Automated Headless Chrome DevTools (`Emulation.setDeviceMetricsOverride`) checking `document.documentElement.scrollWidth <= window.innerWidth` (horizontal overflow tolerance `<= 1 px`), `<main>` layout integrity, and navigation rail/drawer behavior across **7 viewports × 12 primary routes (84 total checks)**.

---

## 1. Iterative Defect Detection & Remediation

During Pass 1 of the 84-point responsive sweep, headless Chrome surfaced two genuine responsive layout regressions:

1. **Tablet (`768x1024`) Global Horizontal Overflow (`+118 px`, `scrollW: 886 px`) & `MapLibreMap` Overlay Bleed-Through:**
   - **Cause:** Persistent left `<aside>` sidebar activated at Tailwind `md:` (`768px`), leaving only `512px` width for `Footer` (`sm:flex-row` with `shrink-0`) and squeezing wide header provenance chips. Additionally, Tailwind hex CSS variables (`--bg-surface: #FFFFFF`) could not compose alpha utilities (`bg-surface/95`), causing map controls over tiles to turn transparent.
   - **Remediation:**
     - Moved the persistent sidebar rail breakpoint cleanly from `md:` (`768px`) to `lg:` (`1024px`) in `Sidebar.jsx` and `Navbar.jsx`, giving `768px` tablet viewports full workspace width backed by the slide-out drawer button.
     - Updated `Footer.jsx` stack breakpoint to `lg:flex-row` with `min-w-0 flex-1` and flex-wrap status metadata.
     - Replaced all `bg-surface/95` / `bg-canvas/95` classes in `MapLibreMap.jsx` with solid CSS-variable surfaces (`bg-surface`, `bg-canvas`).

2. **Compact Desktop (`1024x768`) Card Badge Overflow (`+10 px` to `+32 px` on 5 pages):**
   - **Cause:** Inside 4-column `lg:grid-cols-4` KPI cards at `1024px` width (`1024 - 256 sidebar = 768px` canvas → `~160px` card width), long uppercase `whitespace-nowrap` `ProvenanceBadge` strings (`MODELLED / FORECAST`, `PRELIMINARY SUITABILITY`) exceeded narrow card boundaries.
   - **Remediation:** Added `max-w-full overflow-hidden` + inner `truncate` in `ProvenanceBadge.jsx`, and tightened `shortLabel` values in `src/theme/tokens.js` (`Modelled`, `Preliminary`) while preserving full labels on page headers and tooltips.

---

## 2. Final Post-Fix 84-Point Matrix Result

Re-executed after `npm --prefix frontend run build` (`dist/` compiled in `9.41s`). **84 / 84 checks passed with zero horizontal overflow.**

| Viewport Category | Resolution | Navigation Mode | Routes Tested | Pass Count | Max Horizontal Overflow |
|---|---|---|---|---|---|
| Large Desktop | `1920 × 1080` | Persistent Rail (`w-64`) | 12 | **12 / 12** | `<= 0 px` |
| Standard Desktop | `1440 × 900` | Persistent Rail (`w-64`) | 12 | **12 / 12** | `<= 0 px` |
| Laptop HD | `1366 × 768` | Persistent Rail (`w-64`) | 12 | **12 / 12** | `<= 0 px` |
| Compact Desktop / Landscape Tablet | `1024 × 768` | Persistent Rail (`w-64`) | 12 | **12 / 12** | `<= 0 px` |
| Portrait Tablet | `768 × 1024` | Off-Canvas Drawer (`lg:hidden`) | 12 | **12 / 12** | `<= 0 px` |
| Standard Mobile | `390 × 844` | Off-Canvas Drawer | 12 | **12 / 12** | `<= 0 px` |
| Compact Mobile | `360 × 800` | Off-Canvas Drawer | 12 | **12 / 12** | `<= 0 px` |
| **Combined Verification Total** | **7 Viewports** | **Drawer + Collapsible Rail** | **12 Routes** | **84 / 84** | **0 Failures** |

### Tested Routes Covered Across Every Viewport
`/`, `/national-map`, `/maharashtra`, `/districts/Pune`, `/pune-grid`, `/samruddhi-corridor`, `/forecasting`, `/site-recommendations`, `/route-planner`, `/grid-and-clean-energy`, `/data-management`, `/methodology`.

---

## 3. Visual Layout & Drawer Verification Notes

- **`390x844` Mobile (`14_mobile_overview.png`):** Verified stacked header action icons (`Jury Tour` icon-only, Theme toggle), hamburger drawer button opening `<aside>` cleanly (`mobileDrawerOpened: true`), single-column responsive KPI cards, and clean vertical scroll cadence.
- **`768x1024` Portrait Tablet (`15_tablet_maharashtra.png`):** Verified full-width workspace layout without cramped sidebar compression, legible 5-column spatial buffer bars, and clean 2×2 KPI metric card grid.
- **`1440x900` Desktop (`01_overview_desktop.png`..`13_overview_dark_mode.png`):** Verified light-first government palette legibility, dark-mode CSS variable inversion, solid `bg-surface` map toolbars, and sticky documentation rails.
