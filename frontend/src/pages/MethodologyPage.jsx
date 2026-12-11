import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Scale,
  TrendingUp,
  Sparkles,
  AlertTriangle,
  Globe,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import ProvenanceBadge from '../components/common/ProvenanceBadge';

const SECTIONS = [
  { id: 'scope', label: '1. Geographic Scope', icon: Globe },
  { id: 'crs', label: '2. CRS & Geodesy', icon: Compass },
  { id: 'cgi-mop', label: '3. CGI & MoP 2024', icon: Scale },
  { id: 'forecasting', label: '4. Demand Forecasting', icon: TrendingUp },
  { id: 'siting', label: '5. MCDA & MCLP Siting', icon: Sparkles },
  { id: 'limitations', label: '6. Disclosed Limitations', icon: AlertTriangle },
];

export const MethodologyPage = () => {
  const [activeSection, setActiveSection] = useState('scope');

  const scrollToSection = (id) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-5">
      <PageHeader
        title="Technical Methodology, Geodesy & Statutory Specifications"
        subtitle="Audit-traceable documentation of coordinate reference projections, Ministry of Power (MoP 17.09.2024) compliance rules, parametric EV demand forecasting equations, and MCDA/MCLP siting mathematics."
        sourceType="OFFICIAL"
        scope="India State Overview • Maharashtra (35 Polygons / 36 Districts) • Pune Grid • Samruddhi Corridor"
        sourceLabel="MoP Guidelines 2024, Survey of India, MoRTH VAHAN 4, BEE EV Yatra, NITI Aayog"
        freshness="Phase 9 Verified Baseline"
        actions={
          <Link
            to="/data-management"
            className="gov-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Open Trust Register</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        }
      />

      {/* Responsive Section Navigation Bar (horizontal on <lg, sticky rail on lg+) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-20">
          <div className="gov-card p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded text-xs font-semibold whitespace-nowrap text-left transition-colors ${
                    isActive
                      ? 'bg-gov-blue text-white'
                      : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Documentation Body */}
        <div className="lg:col-span-9 space-y-5">
          {/* 1. Geographic Scope */}
          <section id="scope" className="gov-card p-5 space-y-4 scroll-mt-20">
            <div className="flex items-center justify-between gap-2 flex-wrap border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-gov-blue" />
                <h3 className="text-base font-bold text-ink">
                  1. Geographic Scope & Verified Spatial Inventory
                </h3>
              </div>
              <ProvenanceBadge type="OBSERVED" compact />
            </div>

            <p className="text-xs md:text-sm text-ink-secondary leading-relaxed">
              ChargeAtlas India organizes geospatial EV infrastructure intelligence across four
              verified analytical scales—never mixing coarse state-level estimates with unverified
              synthetic grids:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="gov-card-muted p-3.5 space-y-1">
                <div className="font-bold text-ink">Level 2: Maharashtra State & 36 Districts</div>
                <p className="text-ink-secondary leading-relaxed">
                  <strong>35</strong> mapped boundary polygons (SOI shapefile unifies Mumbai City &
                  Mumbai Suburban cleanly into a single polygon while retaining{' '}
                  <strong>36</strong> district tabular VAHAN records), <strong>886,752</strong>{' '}
                  cumulative VAHAN EVs (baseline core passenger census 484,305), and{' '}
                  <strong>96 public charging points across 25 BEE EV Yatra hub stations</strong>.
                </p>
              </div>
              <div className="gov-card-muted p-3.5 space-y-1">
                <div className="font-bold text-ink">Level 3A: Pune Municipal Urban 1 km² Grid</div>
                <p className="text-ink-secondary leading-relaxed">
                  Evaluates <strong>607 clipped 1 km × 1 km</strong> UTM 43N cells spanning the{' '}
                  <strong>516.18 km²</strong> statutory PMC+PCMC municipal extent (
                  <strong>565.77 km²</strong> polygon envelope union). Only <strong>30 cells (4.94%)</strong>{' '}
                  fall within 1 km MoP reach (<strong>10 cells / 1.65%</strong> direct containment;{' '}
                  <strong>577 cells / 95.06%</strong> unserved), while <strong>293 cells (48.3%)</strong>{' '}
                  exceed 5 km road-network distance (1.32&times; circuity; 180 cells &gt;5 km Euclidean).
                </p>
              </div>
              <div className="gov-card-muted p-3.5 space-y-1 sm:col-span-2">
                <div className="font-bold text-ink">
                  Level 3B: Hindu Hrudaysamrat Balasaheb Thackeray Maharashtra Samruddhi Mahamarg
                </div>
                <p className="text-ink-secondary leading-relaxed">
                  <strong>701 km</strong> statutory design length (<strong>644.3 km</strong>{' '}
                  calculated WGS-84 geodetic vector center-line), partitioned into{' '}
                  <strong>33</strong> 20-km evaluation segments across <strong>17 interchange nodes</strong>. Achieves{' '}
                  <strong>27.3%</strong> compliance with the 20 km spacing norm (9 compliant segments, 24 deficit segments; 10 stations within 20 km corridor buffer;{' '}
                  <strong>0.0% compliance</strong> with the MoP 100 km / ≥240 kW heavy-duty mainline
                  charger requirement).
                </p>
              </div>
            </div>
          </section>

          {/* 2. CRS Standards */}
          <section id="crs" className="gov-card p-5 space-y-4 scroll-mt-20">
            <div className="flex items-center justify-between gap-2 flex-wrap border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-gov-blue" />
                <h3 className="text-base font-bold text-ink">
                  2. Coordinate Reference Systems (CRS) & Geodetic Standards
                </h3>
              </div>
              <ProvenanceBadge type="OFFICIAL" compact />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="gov-table-head uppercase text-[10px] font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">EPSG Code</th>
                    <th className="py-2.5 px-3">Projection Name</th>
                    <th className="py-2.5 px-3">Role in ChargeAtlas India</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  <tr>
                    <td className="py-2.5 px-3 font-mono font-bold text-ink">EPSG:4326</td>
                    <td className="py-2.5 px-3 text-ink">WGS 84 Geographic</td>
                    <td className="py-2.5 px-3 text-ink-secondary">
                      Canonical GeoJSON storage, station coordinates, and spherical Haversine great-circle calculations.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-mono font-bold text-gov-green dark:text-[#4AD2B3]">
                      EPSG:32643
                    </td>
                    <td className="py-2.5 px-3 text-ink">WGS 84 / UTM Zone 43N</td>
                    <td className="py-2.5 px-3 text-ink-secondary">
                      Exact Euclidean area and metric buffering across Pune (516.18 km²), Konkan, Nashik, and Western Maharashtra (72°E–78°E).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-mono font-bold text-gov-green dark:text-[#4AD2B3]">
                      EPSG:32644
                    </td>
                    <td className="py-2.5 px-3 text-ink">WGS 84 / UTM Zone 44N</td>
                    <td className="py-2.5 px-3 text-ink-secondary">
                      Eastern Maharashtra / Vidarbha metric corridor projection (&gt;78°E, Nagpur–Wardha Samruddhi terminus segments).
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-mono font-bold text-ink-muted">EPSG:3857</td>
                    <td className="py-2.5 px-3 text-ink">WGS 84 / Pseudo-Mercator</td>
                    <td className="py-2.5 px-3 text-ink-secondary">
                      Strictly MapLibre tile rendering only; explicitly excluded from area/distance math to eliminate sec(φ) latitude distortion.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 3. CGI & MoP 2024 */}
          <section id="cgi-mop" className="gov-card p-5 space-y-4 scroll-mt-20">
            <div className="flex items-center justify-between gap-2 flex-wrap border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-gov-blue" />
                <h3 className="text-base font-bold text-ink">
                  3. Charging Gap Index (CGI) & MoP 17 Sept 2024 Norms
                </h3>
              </div>
              <ProvenanceBadge type="CALCULATED" compact />
            </div>

            <div className="gov-card-muted p-3.5 font-mono text-xs text-ink border border-line overflow-x-auto">
              CGI_i = w_1 · gap_ev_ratio_score_i + w_2 · gap_spatial_score_i + w_3 · gap_per_capita_score_i + w_4 · gap_policy_score_i
            </div>

            <p className="text-xs md:text-sm text-ink-secondary leading-relaxed">
              Default normalized priority weights in <code className="font-mono">gis.py</code> are{' '}
              <strong>35%</strong> EV-to-Charger Ratio Pressure, <strong>25%</strong> Spatial Coverage
              Deficit (chargers per 1,000 km&sup2;), <strong>20%</strong> Per-Capita Population
              Availability (chargers per 100k residents), and <strong>20%</strong> MoP Policy Target
              Shortfall. Every sub-score is an <em>unmet deficit score</em> normalized to [0, 100],
              where higher CGI indicates urgent planning priority. Slider adjustments normalize custom
              weights to 100% consistently across both FastAPI and Static Edge runtimes.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="gov-card-muted p-3 border-t-2 border-t-gov-blue">
                <div className="font-mono text-[10px] text-ink-muted uppercase">Clause 11(1)(a)</div>
                <div className="font-bold text-ink mt-0.5">Urban 1 km × 1 km Grid</div>
                <p className="text-ink-secondary mt-1">
                  Minimum one public charging station within a 1 km × 1 km urban grid (~0.71 km worst-case reach). Pune stands at <strong>4.9%</strong> 1 km reach.
                </p>
              </div>
              <div className="gov-card-muted p-3 border-t-2 border-t-gov-warning">
                <div className="font-mono text-[10px] text-ink-muted uppercase">Clause 11(1)(b)</div>
                <div className="font-bold text-ink mt-0.5">Highway 20 km Spacing</div>
                <p className="text-ink-secondary mt-1">
                  At least one station every 20 km on both sides of expressways. Samruddhi corridor achieves <strong>27.3%</strong> segment compliance via interchange buffers.
                </p>
              </div>
              <div className="gov-card-muted p-3 border-t-2 border-t-gov-danger">
                <div className="font-mono text-[10px] text-ink-muted uppercase">Clause 11(1)(c)</div>
                <div className="font-bold text-ink mt-0.5">Heavy EV 100 km / ≥240 kW</div>
                <p className="text-ink-secondary mt-1">
                  Heavy-duty buses & trucks require ≥240 kW high-power bays every 100 km.{' '}
                  <strong>0.0%</strong> verified on Samruddhi mainline today.
                </p>
              </div>
            </div>
          </section>

          {/* 4. Demand Forecasting */}
          <section id="forecasting" className="gov-card p-5 space-y-4 scroll-mt-20">
            <div className="flex items-center justify-between gap-2 flex-wrap border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-gov-blue" />
                <h3 className="text-base font-bold text-ink">
                  4. Fleet & Public Energy Demand Forecasting Equations
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <ProvenanceBadge type="MODELLED" compact />
                <ProvenanceBadge type="SCENARIO" compact />
              </div>
            </div>

            <p className="text-xs md:text-sm text-ink-secondary leading-relaxed">
              Multi-horizon fleet forecasts (2025–2030) use a{' '}
              <strong>Parametric Multi-Segment CAGR Formulation</strong> calibrated against VAHAN
              2021–2024 historical registration milestones and cross-checked with OLS exponential/linear
              regressions:
            </p>

            <div className="gov-card-muted p-3.5 font-mono text-xs text-ink border border-line space-y-1 overflow-x-auto">
              <div>N_(s, t) = N_(s, 2024) · (1 + r_s)^(t − 2024)</div>
              <div>
                Public Energy_t (MWh/day) = Σ_s [ N_(s, t) · KmDay_s · EnergyPerKm_s · PublicShare_s ] / (η · 1,000,000) &nbsp;[η = 0.90]
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="gov-table-head uppercase text-[10px] font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Vehicle Segment</th>
                    <th className="py-2.5 px-3 text-right">Daily Utilization</th>
                    <th className="py-2.5 px-3 text-right">Specific Consumption</th>
                    <th className="py-2.5 px-3 text-right">Public Charging Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line font-mono tabular-nums">
                  <tr>
                    <td className="py-2 px-3 font-sans font-semibold text-ink">2W (Electric Two-Wheeler)</td>
                    <td className="py-2 px-3 text-right text-ink">30 km/day</td>
                    <td className="py-2 px-3 text-right text-ink">35 Wh/km</td>
                    <td className="py-2 px-3 text-right text-gov-blue font-semibold">15%</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-sans font-semibold text-ink">3W (Electric Three-Wheeler)</td>
                    <td className="py-2 px-3 text-right text-ink">90 km/day</td>
                    <td className="py-2 px-3 text-right text-ink">80 Wh/km</td>
                    <td className="py-2 px-3 text-right text-gov-blue font-semibold">45%</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-sans font-semibold text-ink">4W (Passenger Car / Fleet)</td>
                    <td className="py-2 px-3 text-right text-ink">45 km/day</td>
                    <td className="py-2 px-3 text-right text-ink">160 Wh/km</td>
                    <td className="py-2 px-3 text-right text-gov-blue font-semibold">30%</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-sans font-semibold text-ink">BUS / Heavy Commercial EV</td>
                    <td className="py-2 px-3 text-right text-ink">180 km/day</td>
                    <td className="py-2 px-3 text-right text-ink">1,200 Wh/km</td>
                    <td className="py-2 px-3 text-right text-gov-blue font-semibold">85%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 5. Candidate Siting (MCDA + Greedy MCLP) */}
          <section id="siting" className="gov-card p-5 space-y-4 scroll-mt-20">
            <div className="flex items-center justify-between gap-2 flex-wrap border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gov-blue" />
                <h3 className="text-base font-bold text-ink">
                  5. Candidate Site Recommendation (6-Criterion MCDA & Greedy MCLP)
                </h3>
              </div>
              <ProvenanceBadge type="PRELIMINARY" compact />
            </div>

            <p className="text-xs md:text-sm text-ink-secondary leading-relaxed">
              Every candidate parcel is scored on a 0–100 composite scale across six auditable
              engineering criteria, followed by a <strong>Greedy Maximal Covering Location Problem (MCLP)</strong>{' '}
              heuristic constrained by Haversine service-radius coverage (blending marginal newly
              covered EV demand at weight 0.7 with scaled MCDA score at weight 0.3). Unlike an MILP
              branch-and-bound solver, the greedy heuristic does not assert universal proof of global
              optimality; however, independent exhaustive enumeration across all 23 candidate sites
              verified a <strong>0.00% empirical optimality gap</strong> for standard planning scenarios:
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              {[
                { name: 'EV Demand Potential', w: '25%' },
                { name: 'Distance from Existing Chargers', w: '20%' },
                { name: 'Infrastructure Gap Severity (CGI)', w: '15%' },
                { name: 'Road Hierarchy Accessibility', w: '15%' },
                { name: 'Electrical Substation Proximity', w: '15%' },
                { name: 'Site Category & Land Suitability', w: '10%' },
              ].map((crit) => (
                <div key={crit.name} className="gov-card-muted p-3 flex items-center justify-between gap-2">
                  <span className="font-medium text-ink">{crit.name}</span>
                  <span className="font-mono font-bold text-gov-blue shrink-0">{crit.w}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Disclosed Limitations */}
          <section
            id="limitations"
            className="gov-card p-5 border-l-4 border-l-gov-warning space-y-3 scroll-mt-20"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-gov-warning" />
                <h3 className="text-base font-bold text-ink">
                  6. Explicit Scientific Disclosures & System Boundaries
                </h3>
              </div>
              <ProvenanceBadge type="PRELIMINARY" compact />
            </div>

            <ul className="space-y-2 text-xs text-ink-secondary list-disc pl-5 leading-relaxed">
              <li>
                <strong>Electrical Feeder Capacity Proxy:</strong> Mapped MSEDCL/MSETCL substation
                locations (766 points; 13 corridor hubs) are real geospatial coordinates, whereas
                feeder spare MVA headroom is an engineering proxy rather than live SCADA telemetry
                until formal utility tie-in review.
              </li>
              <li>
                <strong>Demographic Census Vintage:</strong> District population weights rely on
                the official 2011 Census of India enumeration because updated decennial national census
                microdata has not yet been published.
              </li>
              <li>
                <strong>Public vs Captive Chargers:</strong> BEE EV Yatra captures publicly accessible
                charging stations; private captive fleet depots (e.g., PMPML bus yards) and residential
                wallboxes are excluded from public compliance ratios.
              </li>
              <li>
                <strong>Queueing & Clean-Energy Sizing Assumptions:</strong> M/M/c Erlang-C wait times
                and solar PV / BESS economics use literature parameters (WACC 8.5%, 25-year PV /
                10-year BESS life, irradiance 5.5 kWh/m²/day) explicitly classified as Scenario /
                Preliminary Modelling.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};

export default MethodologyPage;
