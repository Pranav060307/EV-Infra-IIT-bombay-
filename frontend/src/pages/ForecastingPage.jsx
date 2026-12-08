import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  Sliders,
  Info,
  BarChart3,
  Calculator,
  Car,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getHistoricalBaseline, getForecastModels, getChargingDemand } from '../services/api';
import PageHeader from '../components/common/PageHeader';
import MetricCard from '../components/common/MetricCard';
import ProvenanceBadge from '../components/common/ProvenanceBadge';
import { LoadingSkeleton, ErrorState } from '../components/common/StatusStates';
import { useTheme } from '../context/ThemeContext';
import { getChartTokens } from '../theme/tokens';

export const ForecastingPage = () => {
  const { isDark } = useTheme();
  const chart = getChartTokens(isDark);

  const [horizonYear, setHorizonYear] = useState('2027');
  const [scenario, setScenario] = useState('BASE');
  const [customCagr, setCustomCagr] = useState(25);
  const [activeTab, setActiveTab] = useState('PROJECTIONS');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [baselineData, setBaselineData] = useState(null);
  const [modelsData, setModelsData] = useState(null);
  const [demandData, setDemandData] = useState(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [bData, mData] = await Promise.all([
          getHistoricalBaseline(),
          getForecastModels(),
        ]);
        setBaselineData(bData);
        setModelsData(mData);
      } catch (err) {
        console.warn('Initial forecasting metadata warning:', err);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    let isMounted = true;
    const fetchDemand = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = {
          horizon_year: parseInt(horizonYear, 10),
          scenario,
          ...(scenario === 'CUSTOM' ? { custom_cagr: customCagr } : {}),
        };
        const res = await getChargingDemand(params);
        if (isMounted) setDemandData(res);
      } catch (err) {
        if (isMounted) setError(err.message || 'Unable to compute EV demand scenario.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchDemand();
    return () => {
      isMounted = false;
    };
  }, [horizonYear, scenario, customCagr]);

  const baselineTotal = baselineData?.total_ev_registrations || 886752;
  const projectedTotal = demandData?.projected_total_ev || baselineTotal;
  const dailyMWh = demandData?.charging_demand?.total_public_energy_mwh_day || 0;
  const peakMW = demandData?.charging_demand?.peak_charging_power_mw || 0;
  const chargersRecommended = demandData?.infrastructure_requirements?.recommended_public_charging_points || 0;
  const chargersDeficit = demandData?.infrastructure_requirements?.infrastructure_deficit_points || 0;
  const capexCrores = demandData?.infrastructure_requirements?.estimated_expansion_capex_crores_inr || 0;

  const scenarioDefinitions = {
    CONSERVATIVE: {
      name: 'Conservative Trajectory (18% Composite CAGR)',
      desc: 'Constrained adoption due to hardware cost pressure and gradual incentive tapering.',
      compositeCagr: 18,
    },
    BASE: {
      name: 'Base Analytical Scenario (28% Composite CAGR)',
      desc: 'Continues 2021–2024 observed expansion rate with commercial fleet electrification.',
      compositeCagr: 28,
    },
    AGGRESSIVE: {
      name: 'NITI Aayog EV30@30 Scenario (38% Composite CAGR)',
      desc: 'Policy acceleration modeling ~30% overall fleet electrification momentum.',
      compositeCagr: 38,
    },
    CUSTOM: {
      name: `Custom Planner Scenario (${customCagr}% CAGR)`,
      desc: 'Interactive planner growth rate for stress-testing grid capacity.',
      compositeCagr: customCagr,
    },
  };

  const activeScenario = scenarioDefinitions[scenario] || scenarioDefinitions.BASE;

  const trajectoryData = useMemo(() => {
    if (Array.isArray(demandData?.trajectory) && demandData.trajectory.length > 0) {
      return demandData.trajectory.map((pt) => ({
        year: pt.is_observed ? `${pt.year} (Obs.)` : String(pt.year),
        fleet: pt.total_ev,
      }));
    }
    const r = activeScenario.compositeCagr / 100.0;
    const hYr = parseInt(horizonYear, 10);
    const pts = [];
    for (let yr = 2024; yr <= hYr; yr++) {
      const t = yr - 2024;
      pts.push({
        year: yr === 2024 ? '2024 (Obs.)' : String(yr),
        fleet: yr === hYr ? projectedTotal : Math.round(baselineTotal * Math.pow(1 + r, t)),
      });
    }
    return pts;
  }, [demandData, activeScenario.compositeCagr, horizonYear, projectedTotal, baselineTotal]);

  const segments = demandData?.charging_demand?.segment_breakdown || {};
  const predIntervals = demandData?.prediction_intervals;

  if (loading && !demandData) {
    return <LoadingSkeleton cards={4} message="Running EV fleet & infrastructure capacity scenario model..." />;
  }

  if (error) {
    return <ErrorState title="Forecasting Engine Error" message={error} />;
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="EV Demand & Capacity Forecasting"
        subtitle="Transparent parametric CAGR and OLS trend modeling linking historical VAHAN milestones (2021–2024) to 2027/2030 public charging energy, peak MW load, and CapEx scenarios."
        scope={`Maharashtra (${horizonYear} Horizon • ${scenario} Scenario)`}
        sourceLabel="MoRTH VAHAN 4 (2021–2024), NITI Aayog / CEA Parameters"
        freshness="2024 Baseline"
        sourceType="MODELLED"
        badges={<ProvenanceBadge type="SCENARIO" compact />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded border border-line bg-surface p-0.5 text-xs font-mono">
              {['2027', '2030'].map((yr) => (
                <button
                  key={yr}
                  onClick={() => setHorizonYear(yr)}
                  className={`px-3 py-1 rounded transition-colors ${
                    horizonYear === yr ? 'bg-gov-blue text-white font-semibold' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-gov-blue" />
              <select
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
                aria-label="Select growth scenario"
                className="gov-input px-2.5 py-1.5 text-xs"
              >
                <option value="CONSERVATIVE">Conservative (+18% CAGR)</option>
                <option value="BASE">Base Scenario (+28% CAGR)</option>
                <option value="AGGRESSIVE">EV30@30 (+38% CAGR)</option>
                <option value="CUSTOM">Custom Rate Slider</option>
              </select>
            </div>
          </div>
        }
      />

      {/* Custom CAGR Control */}
      {scenario === 'CUSTOM' && (
        <div className="gov-card p-4 border-l-4 border-l-gov-saffron space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-ink">Custom Annual Compound Growth Rate (CAGR)</span>
            <span className="font-mono font-bold text-gov-blue text-sm">{customCagr}% / year</span>
          </div>
          <input
            type="range"
            min="5"
            max="60"
            step="1"
            value={customCagr}
            onChange={(e) => setCustomCagr(Number(e.target.value))}
            className="w-full accent-gov-blue cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-ink-muted font-mono">
            <span>5% Low S-curve</span>
            <span>20% Moderate</span>
            <span>35% Accelerated</span>
            <span>60% Upper Stress</span>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-2 text-xs">
        {[
          { id: 'PROJECTIONS', label: 'Fleet Projections & Bounds', icon: TrendingUp },
          { id: 'MODELS', label: 'Model Validation (2021–2024)', icon: BarChart3 },
          { id: 'DEMAND', label: 'Energy Demand & CapEx Deficit', icon: Calculator },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-medium transition-colors ${
                active ? 'bg-gov-blue text-white' : 'gov-btn-secondary'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: FLEET PROJECTIONS */}
      {activeTab === 'PROJECTIONS' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Observed Baseline (2024)"
              value={baselineTotal.toLocaleString()}
              unit="EVs"
              icon={Car}
              alertType="success"
              sourceType="OBSERVED"
              sourceLabel="VAHAN 4"
            />
            <MetricCard
              title={`Scenario Fleet (${horizonYear})`}
              value={projectedTotal.toLocaleString()}
              unit="EVs"
              subtitle={`+${(projectedTotal - baselineTotal).toLocaleString()} EVs @ ${activeScenario.compositeCagr}% CAGR`}
              icon={TrendingUp}
              sourceType="SCENARIO"
              sourceLabel={scenario}
            />
            <MetricCard
              title="Projected Public Energy"
              value={dailyMWh.toLocaleString()}
              unit="MWh/day"
              subtitle={`Peak Coincident Load: ${peakMW} MW`}
              icon={Zap}
              sourceType="MODELLED"
              sourceLabel="CEA Sizing"
            />
            <MetricCard
              title={`Charger Deficit (${horizonYear})`}
              value={chargersDeficit.toLocaleString()}
              unit="points"
              subtitle={`Required: ${chargersRecommended.toLocaleString()} • Existing: 96`}
              icon={AlertTriangle}
              alertType="warning"
              sourceType="SCENARIO"
              sourceLabel="MoP Ratio 1:28"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="gov-card p-5 space-y-4 min-w-0">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-sm font-bold text-ink">Adoption Trajectory (2024 &rarr; {horizonYear})</h3>
                  <p className="text-xs text-ink-secondary mt-0.5">{activeScenario.name}</p>
                </div>
                <ProvenanceBadge type="SCENARIO" compact />
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trajectoryData} margin={{ top: 10, right: 12, left: 0, bottom: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chart.gridStroke} />
                    <XAxis dataKey="year" stroke={chart.axisStroke} tick={{ fill: chart.axisText, fontSize: 11 }} />
                    <YAxis
                      stroke={chart.axisStroke}
                      tick={{ fill: chart.axisText, fontSize: 11 }}
                      tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M`}
                    />
                    <Tooltip
                      formatter={(val) => [`${Number(val).toLocaleString()} EVs`, 'Scenario Fleet']}
                      contentStyle={{
                        backgroundColor: chart.tooltipBg,
                        borderColor: chart.tooltipBorder,
                        borderRadius: '6px',
                        fontSize: '12px',
                        color: chart.tooltipText,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="fleet"
                      stroke={chart.seriesPrimary}
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: chart.seriesPrimary }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {predIntervals && (
                <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-line font-mono">
                  <div className="gov-card-muted p-2">
                    <span className="text-ink-muted block">80% Uncertainty Band</span>
                    <span className="text-ink font-semibold">
                      {predIntervals.confidence_80_pct.lower_bound.toLocaleString()} &ndash; {predIntervals.confidence_80_pct.upper_bound.toLocaleString()}
                    </span>
                  </div>
                  <div className="gov-card-muted p-2">
                    <span className="text-ink-muted block">95% Uncertainty Band</span>
                    <span className="text-ink font-semibold">
                      {predIntervals.confidence_95_pct.lower_bound.toLocaleString()} &ndash; {predIntervals.confidence_95_pct.upper_bound.toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="gov-card p-5 space-y-4 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-ink">Segment Projections ({horizonYear})</h3>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    Elasticity-weighted fleet shares &amp; public charging energy factor
                  </p>
                </div>
                <ProvenanceBadge type="MODELLED" compact />
              </div>

              <div className="space-y-2.5 text-xs">
                {Object.entries(segments).map(([k, seg]) => (
                  <div key={k} className="gov-card-muted p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-ink truncate">{seg.name}</div>
                      <div className="text-ink-secondary text-[11px] font-mono">
                        {seg.consumption_kwh_per_km} kWh/km &bull; {seg.public_charging_share_pct}% public &bull; {seg.public_daily_energy_mwh} MWh/d
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-bold text-gov-blue text-sm font-mono tabular-nums">
                        {(seg.projected_fleet || 0).toLocaleString()}
                      </div>
                      <div className="text-[10px] text-ink-muted font-mono">
                        {Math.round(((seg.projected_fleet || 0) / Math.max(1, projectedTotal)) * 100)}% share
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MODEL VALIDATION */}
      {activeTab === 'MODELS' && (
        <div className="gov-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-ink flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-gov-blue" />
              <span>Comparative Forecast Model Validation (2021–2024 Annual VAHAN Milestones)</span>
            </h3>
            <ProvenanceBadge type="MODELLED" compact />
          </div>

          <p className="text-xs text-ink-secondary leading-relaxed">
            Validated strictly against the four official annual cumulative milestones (2021: 78,500; 2022: 189,400; 2023: 445,200; 2024: 886,752) using transparent parametric compounding and OLS regression rather than black-box neural or SARIMA claims without monthly granularity.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-line">
              <thead className="gov-table-head font-mono text-[10px] uppercase">
                <tr>
                  <th className="py-2.5 px-3">Model Formulation</th>
                  <th className="py-2.5 px-3">Equation</th>
                  <th className="py-2.5 px-3">MAPE (%)</th>
                  <th className="py-2.5 px-3">R&sup2; Fit</th>
                  <th className="py-2.5 px-3">Planning Suitability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {(modelsData?.models_evaluated || []).map((m, idx) => (
                  <tr key={idx} className="hover:bg-surface-muted">
                    <td className="py-2.5 px-3 font-semibold text-ink">{m.name}</td>
                    <td className="py-2.5 px-3 font-mono text-gov-blue text-[11px]">{m.formula}</td>
                    <td className="py-2.5 px-3 font-bold font-mono text-[#A57016]">{m.mape_percentage}%</td>
                    <td className="py-2.5 px-3 font-mono text-gov-green">{m.r_squared ?? 'N/A'}</td>
                    <td className="py-2.5 px-3 text-ink-secondary">{m.suitability}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="gov-card-muted p-3.5 text-xs text-ink-secondary space-y-1 border-l-4 border-l-gov-warning">
            <div className="font-semibold text-ink">Time-Series Granularity Limitation</div>
            <p>
              VAHAN open portals aggregate cumulative counts annually without continuous monthly telemetry over 60+ periods. Therefore, multi-scenario elasticity compounding is used to frame plausible planning envelopes cleanly.
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: ENERGY DEMAND & CAPEX */}
      {activeTab === 'DEMAND' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MetricCard
              title="Public Charging Energy"
              value={dailyMWh.toLocaleString()}
              unit="MWh/day"
              subtitle="NITI Aayog utilization parameters"
              icon={Zap}
              sourceType="MODELLED"
              sourceLabel="NITI / CEA"
            />
            <MetricCard
              title="Peak Coincident Load"
              value={peakMW}
              unit="MW"
              subtitle="14-hour daily window • Cf = 1.25"
              icon={TrendingUp}
              alertType="warning"
              sourceType="MODELLED"
              sourceLabel="CEA Norm"
            />
            <MetricCard
              title="Estimated CapEx Need"
              value={`₹ ${capexCrores.toLocaleString()}`}
              unit="Cr"
              subtitle="Assumed ₹8 Lakhs avg per dispenser + HT connection"
              icon={Calculator}
              alertType="danger"
              sourceType="SCENARIO"
              sourceLabel="Planning Est."
            />
          </div>

          <div className="gov-card p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                <Calculator className="w-4 h-4 text-gov-blue" />
                <span>Energy &amp; Dispenser Sizing Equations (Transparent Parameters)</span>
              </h3>
              <ProvenanceBadge type="MODELLED" compact />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="gov-card-muted p-4 space-y-2">
                <div className="font-semibold text-ink">Daily Public Energy Formula</div>
                <div className="font-mono text-gov-green bg-surface p-2.5 rounded border border-line text-[11px]">
                  E_daily = &Sigma; (N_v &times; KM_v &times; EC_v &times; f_public) / &eta;
                </div>
                <ul className="text-ink-secondary space-y-1 list-disc pl-4 text-[11px]">
                  <li>Daily distance: 2W 30 km, 3W 90 km, 4W 45 km, Bus 180 km</li>
                  <li>Specific consumption: 2W 35 Wh/km, 3W 80 Wh/km, 4W 160 Wh/km, Bus 1.2 kWh/km</li>
                  <li>Public share: 2W 15%, 3W 45%, 4W 30%, Bus 85% (&eta; = 90%)</li>
                </ul>
              </div>

              <div className="gov-card-muted p-4 space-y-2">
                <div className="font-semibold text-ink">Charger Capacity Sizing</div>
                <div className="font-mono text-gov-blue bg-surface p-2.5 rounded border border-line text-[11px]">
                  CP_req = max(E_daily / (30 kW &times; 16 h &times; 0.35), N_total / 28)
                </div>
                <ul className="text-ink-secondary space-y-1 list-disc pl-4 text-[11px]">
                  <li>Throughput assumption: 168 kWh/dispenser/day (30 kW @ 35% utilization)</li>
                  <li>Policy ratio floor: 1 public point per 28 EVs</li>
                  <li>Baseline subtraction: 96 verified public points currently tracked</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scientific Footer Disclosure */}
      <div className="gov-card p-4 border-l-4 border-l-gov-green text-xs text-ink-secondary flex items-start gap-2.5">
        <Info className="w-4 h-4 text-gov-green shrink-0 mt-0.5" />
        <div>
          <strong className="text-ink">Scenario vs Observed Data Boundary:</strong>{' '}
          The 2024 fleet baseline ({baselineTotal.toLocaleString()} EVs) is observed from VAHAN 4. All 2027/2030 curves, MW demand figures, and CapEx totals are user-configurable scenario planning estimates—not statutory government commitments.
        </div>
      </div>
    </div>
  );
};

export default ForecastingPage;
