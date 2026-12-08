# ChargeAtlas India — Phase 10 Centralized Design System Specification

**Platform Title:** National EV Infrastructure Intelligence & Planning Platform  
**Version:** 10.0 (`2026-12-08`)  
**Scope:** Centralized color tokens, CSS variables, typography, surface architecture, cartographic palette, and epistemic provenance badges across all UI modules, charts, and maps.

---

## 1. Visual Direction & Principles

ChargeAtlas India shifts from an ad-hoc dark/neon developer dashboard to a restrained, authoritative public-sector GIS planning workspace tailored for review by the Ministry of Heavy Industries, State Transport Departments, urban planning authorities, and DisCom engineering teams.

**Design Tenets:**
- **Clarity Over Decoration:** Subtle `1px` crisp borders (`#DCE3EA`), restrained shadows, zero neon glows, zero purple gradients, and zero heavy glassmorphism.
- **High-Contrast Legibility:** Light-first default canvas (`#F3F5F7`) with clean white analytical cards (`#FFFFFF`) anchored by a structural Primary Navy navigation chrome (`#142D4E`), paired with an equally consistent dark mode (`html.dark`) driven cleanly by CSS custom properties rather than `!important` overrides.
- **Epistemic Visual Coding:** Colors strictly carry semantic meaning—verified data stays green (`#13836B`), policy/spatial actions stay blue (`#245A83`), deficits trigger warm amber (`#D49A32`) or critical crimson (`#C44949`), and restrained saffron (`#E5A13A`) denotes key insights and priority callouts.

---

## 2. Master Color Palette & Semantic Tokens

Defined in `frontend/src/index.css` (CSS variables), `frontend/tailwind.config.js` (Tailwind theme classes), and `frontend/src/theme/tokens.js` (JS constants for Recharts & MapLibre).

| Token Name | Hex Code | Tailwind Utility | Intended Semantic Role |
|---|---|---|---|
| **Primary Navy** | `#142D4E` | `bg-gov-navy`, `text-gov-navy` | Header bar, left sidebar, major structural headers |
| **Secondary Navy** | `#1D4267` | `bg-gov-navy-sec`, `border-gov-navy-sec` | Navigation hover surfaces, rail metadata cards, active header tags |
| **Government Blue** | `#245A83` | `bg-gov-blue`, `text-gov-blue` | Primary buttons, active navigation rail indicator, GIS controls |
| **Interactive Blue** | `#3278A8` | `bg-gov-interactive`, `text-gov-interactive` | Button hover states, focus rings, links, secondary series |
| **India Saffron Accent** | `#E5A13A` | `text-gov-saffron`, `border-gov-saffron` | Presentation triggers, key policy callouts, active highlights |
| **India Green** | `#13836B` | `bg-gov-green`, `text-gov-green` | Official Source / Verified data, MoP compliance states |
| **Success** | `#23845B` | `text-gov-success` | Passing thresholds, positive coverage indicators |
| **Warning** | `#D49A32` | `text-gov-warning` | Moderate gap tiers (`1 km` reach, modelled/scenario indicators) |
| **Danger** | `#C44949` | `text-gov-danger` | Critical deficit tiers (`>1 km`, zero-charger districts, errors) |
| **Main Background** | `#F3F5F7` | `bg-canvas` (`--bg-canvas`) | Primary workspace background canvas (`#0B1624` in dark mode) |
| **Surface** | `#FFFFFF` | `bg-surface` (`--bg-surface`) | Cards, inspector sidebars, tables, modals (`#112238` in dark mode) |
| **Surface Muted** | `#F8FAFC` | `bg-surface-muted` (`--bg-surface-muted`) | Table headers, secondary sub-panels (`#162B47` in dark mode) |
| **Border** | `#DCE3EA` | `border-line` (`--border-default`) | Card borders, grid dividers, input outlines (`#253E5E` in dark mode) |
| **Primary Text** | `#182635` | `text-ink` (`--text-primary`) | Headings, KPI figures, table cell values (`#F3F5F7` in dark mode) |
| **Secondary Text** | `#647486` | `text-ink-secondary` (`--text-secondary`) | Labels, descriptions, axis labels (`#B3C2D1` in dark mode) |
| **Muted Text** | `#8996A5` | `text-ink-muted` (`--text-muted`) | Footnotes, timestamps, inactive metadata (`#8996A5` in dark mode) |
| **Map Background** | `#E9EEF2` | `bg-gov-map` (`--map-canvas`) | Cartographic container background (`#0F1D2E` in dark mode) |

---

## 3. Typography & Hierarchy Scale

- **Primary UI Font:** `Inter`, system sans-serif (`cv02`, `cv03`, `cv04`, `cv11`).
- **Numeric / Coordinate / Identifier Font:** `JetBrains Mono` with `.tabular-nums` on all KPI numbers, chainages, lat/lon coordinates, and audit table figures.
- **Scale:**
  - Page Module Title: `text-xl md:text-2xl font-semibold tracking-tight text-ink`
  - Section Title: `text-base font-semibold text-ink`
  - KPI Primary Value: `text-2xl md:text-3xl font-bold font-mono tabular-nums`
  - KPI Label / Table Column Header: `text-[11px] font-semibold uppercase tracking-wider text-ink-secondary`
  - Body / Technical Notes: `text-xs md:text-sm text-ink-secondary leading-relaxed`
  - Footnotes / Sources / Timestamps: `text-[11px] font-mono text-ink-muted`

---

## 4. Standardized Component Contracts

1. **`PageHeader` (`components/common/PageHeader.jsx`):** Standard header bar per route with module title, scope subtitle, inline `ProvenanceBadge`, data freshness tag, and right-aligned action buttons.
2. **`MetricCard` (`components/common/MetricCard.jsx`):** Supports `title`, `value`, `unit`, `scope`, `sourceType` (`OFFICIAL`, `OBSERVED`, `CALCULATED`, `MODELLED`, `SCENARIO`, `PRELIMINARY`), `sourceLabel`, `freshness`, `subtitle`, `alertType` (`normal`, `success`, `warning`, `danger`), and `trend`.
3. **`ProvenanceBadge` (`components/common/ProvenanceBadge.jsx`):** Renders uniform epistemic classification pills across headers, charts, map panels, and modal summaries.
4. **Status States (`components/common/StatusStates.jsx`):** `LoadingSkeleton`, `ErrorState` (with retry handler), and `EmptyState` (clear explanation + actionable recovery).

---

## 5. Chart & Map Token Alignment

All Recharts (`PieChart`, `BarChart`, `LineChart`, `ComposedChart`) and MapLibre GL styles consume `getChartTokens(isDark)` and `GOV_PALETTE` from `frontend/src/theme/tokens.js` so light/dark switching updates axis lines, grid strokes, tooltips, polygon fills, and station symbols cohesively without inline rainbow palettes.
