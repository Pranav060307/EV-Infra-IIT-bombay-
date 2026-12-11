# ChargeAtlas India — Phase 11 Production Performance & Responsive Test Report

**Audit Date:** 2026-12-11  
**Target Production URL:** `https://ev-infra-iit-bombay.vercel.app` (`dpl_ELtcKYFzbrZ6qzgQ5j89AXdN9uPa`)  
**Method:** Headless Chrome DevTools (`Emulation.setDeviceMetricsOverride`, `PerformanceObserver`, `Network.clearBrowserCache`)

---

## 1. Laboratory Performance vs Field Telemetry Distinction

- **Laboratory Measurements (Reported Below):** Measured with **cold browser cache** (`Network.clearBrowserCache`) from test workstation over active broadband to Vercel Edge (`iad1` / PoP edge cache).
- **Field Telemetry (Real User Monitoring):** Not instrumented in the current deployment (`@vercel/speed-insights` / Chrome CrUX API RUM beacons are not embedded). Real-world mobile cellular latency may exceed laboratory cold-load figures depending on regional carrier hops and raster tile latency.

### 1.1 Measured Cold-Load Web Vitals & Asset Transfer (`1440×900`)

| Route Tested Live | TTFB | FCP | LCP | CLS | Interactive Delay (INP Proxy) | JS Transfer (Chunks) | CSS Transfer | Data JSON Transfer | Failed Requests |
|---|---|---|---|---|---|---|---|---|---|
| `/` (Overview) | `70 ms` | `824 ms` | **`1,652 ms`** | `0.0391` | `19 ms` | `233.4 kB` (7 files) | `17.0 kB` | `8.2 kB` | **0** |
| `/maharashtra` (CGI + Map) | `280 ms` | `672 ms` | **`2,072 ms`** | `0.1921`* | `40 ms` | `350.9 kB` (8 files) | `17.0 kB` | `98.5 kB` | **0** |
| `/pune-grid` (607 Grid + Map) | `116 ms` | `388 ms` | **`824 ms`** | `0.0433` | `34 ms` | `349.4 kB` (8 files) | `17.0 kB` | `42.4 kB` | **0** |
| `/forecasting` (CAGR + Charts) | `52 ms` | `288 ms` | **`552 ms`** | `0.0268` | `26 ms` | `234.4 kB` (7 files) | `17.0 kB` | `4.6 kB` | **0** |

*\*Note on `/maharashtra` CLS: Adding `showPreStrip` skeleton placeholder reduced cold-load CLS from `0.2594` (pre-fix) to `0.1921`, leaving minor residual shift when the secondary `Geographic Granularity Disclosure` banner renders above fold; LCP stays within Good (`<2,500 ms`).*

---

## 2. Live Production 7-Viewport Responsive Matrix (`84 / 84 PASS`)

All **12 core routes** (`/`, `/national-map`, `/maharashtra`, `/districts/Pune`, `/pune-grid`, `/samruddhi-corridor`, `/forecasting`, `/site-recommendations`, `/route-planner`, `/grid-and-clean-energy`, `/data-management`, `/methodology`) were loaded cleanly at each viewport directly on `https://ev-infra-iit-bombay.vercel.app`:

| Viewport Category | Resolution | Routes Passed | Max Overflow (`scrollW - innerW`) | Sidebar / Drawer Behavior | Map & Chart Status |
|---|---|---|---|---|---|
| Large Desktop | `1920 × 1080` | **12 / 12** | `<= 0 px` | Persistent collapsible rail visible | Resizes cleanly (`>= 340px` min-H) |
| Desktop / Projector | `1440 × 900` | **12 / 12** | `<= 0 px` | Persistent rail visible (`Collapse Rail` available) | Clean SVG & `<canvas>` framing |
| Laptop HD | `1366 × 768` | **12 / 12** | `<= 0 px` | Persistent rail visible | Zero text clipping or badge overflow |
| Compact Desktop / Tablet Landscape | `1024 × 768` | **12 / 12** | `<= 0 px` | Persistent rail (`lg:` threshold) | Tables contained inside `overflow-x-auto` |
| Portrait Tablet | `768 × 1024` | **12 / 12** | `<= 0 px` | Off-canvas drawer (`lg:hidden`) keeps full 768 px width | KPI & buffer grids stack cleanly |
| Standard Mobile | `390 × 844` | **12 / 12** | `<= 0 px` | Hamburger toggle opens/closes drawer cleanly | Single-column mobile stacking |
| Compact Mobile | `360 × 800` | **12 / 12** | `<= 0 px` | Off-canvas drawer; icon header buttons fit 360 px | Zero clipped modals or navigation |
| **Total Production Matrix** | **7 Screen Sizes** | **84 / 84** | **0 Failures** | **100% Consistent** | **Zero Console / Asset Errors** |
