import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Layers,
  AlertCircle,
  ArrowRight,
  Database,
  Info,
  Car,
} from 'lucide-react';
import MetricCard from '../components/common/MetricCard';
import PageHeader from '../components/common/PageHeader';
import ProvenanceBadge from '../components/common/ProvenanceBadge';
import { LoadingSkeleton, ErrorState } from '../components/common/StatusStates';
import { getDistrictAnalysis, getPolicyCompliance, getGISHealth } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { getChartTokens } from '../theme/tokens';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export const OverviewPage = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const chart = getChartTokens(isDark);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [districtData, setDistrictData] = useState(null);
  const [policyData, setPolicyData] = useState(null);
  const [gisHealth, setGisHealth] = useState(null);

  const fetchOverviewData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [distRes, polRes, healthRes] = await Promise.allSettled([
        getDistrictAnalysis(),
        getPolicyCompliance(),
        getGISHealth(),
      ]);
      if (distRes.status === 'rejected' && polRes.status === 'rejected') {
        throw new Error('Core overview datasets could not be retrieved.');
      }
      if (distRes.status === 'fulfilled') setDistrictData(distRes.value);
      if (polRes.status === 'fulfilled') setPolicyData(polRes.value);
      if (healthRes.status === 'fulfilled') setGisHealth(healthRes.value);
    } catch (err) {
      setError(err.message || 'Unable to load executive overview datasets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverviewData();
  }, []);

  const fleetTotals = useMemo(() => {
    if (!districtData?.districts?.length) {
      return { total: 886752, tw: 589450, thw: 137900, fw: 157000, bus: 2402 };
    }
    const dList = districtData.districts;
    return {
      total: dList.reduce((acc, d) => acc + (d.total_ev || 0), 0),
      tw: dList.reduce((acc, d) => acc + (d.ev_2w || 0), 0),
      thw: dList.reduce((acc, d) => acc + (d.ev_3w || 0), 0),
      fw: dList.reduce((acc, d) => acc + (d.ev_4w || 0), 0),
      bus: dList.reduce((acc, d) => acc + (d.ev_bus || 0), 0),
    };
  }, [districtData]);

  const pct = (val) =>
    fleetTotals.total > 0 ? ((val / fleetTotals.total) * 100).toFixed(1) : '0.0';

  const vehicleChartData = [
    { name: '2-Wheelers (2W)', value: fleetTotals.tw, color: chart.pieSegments[0] },
    { name: '4-Wheelers (LMV)', value: fleetTotals.fw, color: chart.pieSegments[2] },
    { name: '3-Wheelers (3W)', value: fleetTotals.thw, color: chart.pieSegments[1] },
    { name: 'Commercial Buses', value: fleetTotals.bus, color: chart.pieSegments[3] },
  ];

  const { districtChartData, topDistrict, unservedDistrictsCount } = useMemo(() => {
    if (!districtData?.districts?.length) {
      return { districtChartData: [], topDistrict: null, unservedDistrictsCount: 24 };
    }
    const sorted = [...districtData.districts].sort((a, b) => (b.total_ev || 0) - (a.total_ev || 0));
    const top6 = sorted.slice(0, 6).map((d) => ({
      name: d.district.length > 12 ? `${d.district.substring(0, 10)}..` : d.district,
      fullName: d.district,
      EVs: d.total_ev,
      Chargers: d.verified_charging_points || 0,
    }));
    const unserved = districtData.districts.filter(
      (d) => (d.verified_charging_points || 0) === 0
    ).length;
    return {
      districtChartData: top6,
      topDistrict: sorted[0] || null,
      unservedDistrictsCount: unserved,
    };
  }, [districtData]);

  if (loading) {
    return <LoadingSkeleton cards={4} showMap={false} message="Loading statewide analytical summary..." />;
  }

  if (error) {
    return <ErrorState title="Overview Load Error" message={error} onRetry={fetchOverviewData} />;
  }

  const puneUrbanCompliance =
    policyData?.urban_evaluation?.effective_service_radius_compliance_pct ?? 4.9;
  const samruddhiCompliance =
    policyData?.expressway_evaluation?.provision_1_spacing_20km?.compliance_percentage ?? 27.3;
  const samruddhiHDVCompliance =
    policyData?.expressway_evaluation?.provision_3_heavy_duty_fast_charging_100km?.compliance_percentage ?? 0;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Executive Infrastructure Overview"
        subtitle="Consolidated geospatial baseline linking MoRTH VAHAN 4 EV registrations with BEE EV Yatra public charging infrastructure and MoP September 2024 planning benchmarks across Maharashtra."
        scope="Maharashtra State (36 Tabular Districts / 35 Boundary Polygons)"
        sourceLabel="MoRTH VAHAN 4, BEE EV Yatra, Census 2011, MSRDC"
        freshness="Oct 2024 Snapshot"
        sourceType="OBSERVED"
        actions={
          <>
            <button
              onClick={() => navigate('/maharashtra')}
              className="gov-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <span>Explore 36 Districts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/data-management')}
              className="gov-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <Database className="w-3.5 h-3.5 text-gov-blue" />
              <span>Source Register</span>
            </button>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Cumulative EV Fleet"
          scope="Maharashtra (36 Districts)"
          value={fleetTotals.total.toLocaleString()}
          unit="EVs"
          icon={Car}
          sourceType="OBSERVED"
          sourceLabel="VAHAN 4"
          freshness="Oct 2024"
          subtitle="Manual RTO-aggregated census across 2W, 3W, 4W & Bus classes."
        />
        <MetricCard
          title="Verified Public Stations"
          scope="BEE Physical Hubs"
          value={gisHealth?.verified_stations_count ?? 25}
          unit="sites"
          icon={MapPin}
          alertType="success"
          sourceType="OBSERVED"
          sourceLabel="BEE EV Yatra"
          subtitle="Excludes captive depots & private home wallboxes."
        />
        <MetricCard
          title="Public Charging Points"
          scope="Dispensers State-Wide"
          value={districtData?.total_verified_charging_points ?? 96}
          unit="points"
          icon={Layers}
          sourceType="OBSERVED"
          sourceLabel="BEE EV Yatra"
          subtitle={`${unservedDistrictsCount} of 36 districts record zero verified public chargers.`}
        />
        <MetricCard
          title="State EV-to-Charger Ratio"
          scope="Infrastructure Deficit"
          value={
            districtData?.state_ev_to_charger_ratio
              ? `${Math.round(districtData.state_ev_to_charger_ratio).toLocaleString()}:1`
              : '9,237:1'
          }
          icon={AlertCircle}
          alertType="danger"
          sourceType="CALCULATED"
          sourceLabel="Spatial Join"
          subtitle={`Statewide avg CGI priority score: ${districtData?.average_charging_gap_index ?? 98.2} / 100.`}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Fleet Breakdown */}
        <div className="gov-card p-5 space-y-4 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <h3 className="text-sm font-bold text-ink">Electric Vehicle Segment Composition</h3>
              <p className="text-xs text-ink-secondary mt-0.5">
                Distribution across {fleetTotals.total.toLocaleString()} cumulative registrations
              </p>
            </div>
            <ProvenanceBadge type="OBSERVED" compact />
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={vehicleChartData}
                  cx="50%"
                  cy="48%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {vehicleChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => `${Number(val).toLocaleString()} EVs`}
                  contentStyle={{
                    backgroundColor: chart.tooltipBg,
                    borderColor: chart.tooltipBorder,
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: chart.tooltipText,
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={32}
                  formatter={(val) => <span style={{ color: chart.axisText, fontSize: '11px' }}>{val}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-line text-center text-xs">
            <div className="gov-card-muted p-2">
              <div className="text-ink-secondary text-[11px]">2-Wheelers</div>
              <div className="font-bold font-mono text-gov-blue dark:text-[#7EC2EB] mt-0.5 tabular-nums">
                {pct(fleetTotals.tw)}%
              </div>
            </div>
            <div className="gov-card-muted p-2">
              <div className="text-ink-secondary text-[11px]">3-Wheelers</div>
              <div className="font-bold font-mono text-gov-green mt-0.5 tabular-nums">
                {pct(fleetTotals.thw)}%
              </div>
            </div>
            <div className="gov-card-muted p-2">
              <div className="text-ink-secondary text-[11px]">4-Wheelers</div>
              <div className="font-bold font-mono text-gov-interactive mt-0.5 tabular-nums">
                {pct(fleetTotals.fw)}%
              </div>
            </div>
            <div className="gov-card-muted p-2">
              <div className="text-ink-secondary text-[11px]">E-Buses</div>
              <div className="font-bold font-mono text-[#A57016] dark:text-gov-saffron mt-0.5 tabular-nums">
                {pct(fleetTotals.bus)}%
              </div>
            </div>
          </div>
        </div>

        {/* Chart 2: Top 6 EV Districts vs Verified Chargers */}
        <div className="gov-card p-5 space-y-4 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <h3 className="text-sm font-bold text-ink">Top 6 EV Districts vs Verified Charging Points</h3>
              <p className="text-xs text-ink-secondary mt-0.5">
                Hover bars to compare district EV volume against verified public dispensers
              </p>
            </div>
            <ProvenanceBadge type="CALCULATED" compact />
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtChartData} margin={{ top: 8, right: 12, left: 0, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.gridStroke} />
                <XAxis dataKey="name" stroke={chart.axisStroke} tick={{ fill: chart.axisText, fontSize: 11 }} />
                <YAxis
                  yAxisId="left"
                  stroke={chart.axisStroke}
                  tick={{ fill: chart.axisText, fontSize: 11 }}
                  tickFormatter={(val) => `${Math.round(val / 1000)}k`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke={chart.seriesSaffron}
                  tick={{ fill: chart.axisText, fontSize: 11 }}
                />
                <Tooltip
                  formatter={(val, name) => [Number(val).toLocaleString(), name]}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.fullName || label}
                  contentStyle={{
                    backgroundColor: chart.tooltipBg,
                    borderColor: chart.tooltipBorder,
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: chart.tooltipText,
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={28}
                  formatter={(val) => <span style={{ color: chart.axisText, fontSize: '11px' }}>{val}</span>}
                />
                <Bar yAxisId="left" dataKey="EVs" fill={chart.seriesPrimary} radius={[3, 3, 0, 0]} name="Registered EVs" />
                <Bar yAxisId="right" dataKey="Chargers" fill={chart.seriesSaffron} radius={[3, 3, 0, 0]} name="Public Chargers (Right Axis)" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {topDistrict && (
            <div className="gov-card-muted p-3 text-xs text-ink-secondary leading-relaxed">
              <strong className="text-ink">Observed Insight ({topDistrict.district}):</strong>{' '}
              {(topDistrict.total_ev || 0).toLocaleString()} registered EVs served by{' '}
              <strong className="text-ink font-mono">{topDistrict.verified_charging_points || 0}</strong> verified public points (
              {topDistrict.ev_to_charger_ratio ? `${Math.round(topDistrict.ev_to_charger_ratio).toLocaleString()}:1` : 'Zero public points'} ratio).
            </div>
          )}
        </div>
      </div>

      {/* Policy & Data Governance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* MoP Sept 2024 Benchmarks */}
        <div className="gov-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-ink font-semibold font-mono">
              <Info className="w-4 h-4 text-gov-saffron shrink-0" />
              <span>Ministry of Power (Sept 2024) Benchmarks</span>
            </div>
            <ProvenanceBadge type="OFFICIAL" compact />
          </div>

          <div className="space-y-2.5 text-xs">
            <button
              onClick={() => navigate('/pune-grid')}
              className="w-full text-left gov-card-muted p-3 hover:border-gov-interactive transition-colors block"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ink">Urban Density Target — Clause 11(1)(a)</span>
                <span className="font-mono font-bold text-gov-danger">{puneUrbanCompliance}% Compliant</span>
              </div>
              <p className="text-ink-secondary mt-1">
                Target of &ge;1 charging station per 1 km &times; 1 km urban grid by FY 2029–30 (evaluated on 607 Pune UTM 43N cells).
              </p>
            </button>

            <button
              onClick={() => navigate('/samruddhi-corridor')}
              className="w-full text-left gov-card-muted p-3 hover:border-gov-interactive transition-colors block"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ink">Highway Spacing — Clause 11(1)(b)</span>
                <span className="font-mono font-bold text-[#A57016] dark:text-gov-saffron">{samruddhiCompliance}% (20 km)</span>
              </div>
              <p className="text-ink-secondary mt-1">
                At least 1 charging station every 20 km on both sides (directional carriageway metadata currently unverified).
              </p>
            </button>

            <button
              onClick={() => navigate('/samruddhi-corridor')}
              className="w-full text-left gov-card-muted p-3 hover:border-gov-interactive transition-colors block"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ink">Heavy-Duty Hubs — Clause 11(1)(c) &amp; 12(7)</span>
                <span className="font-mono font-bold text-gov-danger">{samruddhiHDVCompliance}% (&ge;240 kW)</span>
              </div>
              <p className="text-ink-secondary mt-1">
                Minimum 2 chargers of &ge;240 kW capacity required every 100 km along expressways for buses and electric freight.
              </p>
            </button>
          </div>
        </div>

        {/* Provenance Register Summary */}
        <div className="gov-card p-5 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-wider text-ink font-semibold font-mono">
                Data Provenance &amp; Audit Classifications
              </span>
              <ProvenanceBadge type="OFFICIAL" compact />
            </div>
            <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">
              Observed registries, deterministic spatial metrics, modelled forecasts, and preliminary substation candidates are explicitly separated across every dashboard view.
            </p>

            <div className="space-y-2 mt-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded bg-surface-muted border border-line gap-2">
                <span className="text-ink font-medium">MoRTH VAHAN 4 Dashboard</span>
                <span className="font-mono font-semibold text-[#A57016] dark:text-gov-saffron shrink-0">
                  OBSERVED (Manual Export)
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded bg-surface-muted border border-line gap-2">
                <span className="text-ink font-medium">BEE EV Yatra Directory</span>
                <span className="font-mono font-semibold text-gov-green shrink-0">
                  OBSERVED (25 Hubs / 96 Pts)
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded bg-surface-muted border border-line gap-2">
                <span className="text-ink font-medium">Census 2011 &amp; District Polygons</span>
                <span className="font-mono font-semibold text-gov-green shrink-0">
                  OFFICIAL (35 Poly / 36 Tab)
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded bg-surface-muted border border-line gap-2">
                <span className="text-ink font-medium">MSEDCL Feeder MVA Headroom</span>
                <span className="font-mono font-semibold text-gov-danger shrink-0">
                  RESTRICTED (Preliminary Only)
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-line flex items-center justify-between text-xs text-ink-muted">
            <span className="font-mono">SHA-256 Registry &amp; Method Specs</span>
            <button
              onClick={() => navigate('/data-management')}
              className="text-gov-blue hover:text-gov-interactive font-semibold inline-flex items-center gap-1"
            >
              <span>Inspect Register</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewPage;
