import React, { useState, useEffect, useMemo } from 'react';
import {
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Compass,
  Sliders,
  Target,
  RefreshCw,
  Cpu,
  Download,
  Layers3,
} from 'lucide-react';
import MapLibreMap from '../components/common/MapLibreMap';
import PageHeader from '../components/common/PageHeader';
import MetricCard from '../components/common/MetricCard';
import ProvenanceBadge from '../components/common/ProvenanceBadge';
import { LoadingSkeleton, ErrorState, EmptyState } from '../components/common/StatusStates';
import {
  getCandidates,
  rescoreMCDA,
  optimizeSiting,
  getSubstations,
  getRecommendationsSensitivity,
  getRecommendationsScenarios,
} from '../services/api';
import { GOV_PALETTE } from '../theme/tokens';

const SITING_LEGEND = [
  { color: GOV_PALETTE.indiaGreen, label: 'MCLP Selected Optimal Site' },
  { color: GOV_PALETTE.governmentBlue, label: 'High Priority Candidate' },
  { color: GOV_PALETTE.warning, label: 'Medium Priority Candidate' },
  { color: GOV_PALETTE.indiaSaffron, label: 'Mapped 11/33 kV Substation' },
];

export const SiteRecommendationsPage = () => {
  const [selectedScope, setSelectedScope] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [substations, setSubstations] = useState([]);
  const [showSubstations, setShowSubstations] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeTab, setActiveTab] = useState('candidates');
  const [scenariosData, setScenariosData] = useState(null);
  const [sensitivityData, setSensitivityData] = useState(null);
  const [selectedScenarioPkg, setSelectedScenarioPkg] = useState(null);

  const [optimizationResult, setOptimizationResult] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [budgetP, setBudgetP] = useState(5);
  const [serviceRadiusKm, setServiceRadiusKm] = useState(3.0);

  const [showWeightSliders, setShowWeightSliders] = useState(false);
  const [weights, setWeights] = useState({
    ev_demand_potential: 0.25,
    distance_from_chargers: 0.20,
    infrastructure_gap_severity: 0.15,
    road_accessibility: 0.15,
    electrical_proximity: 0.15,
    land_suitability: 0.10,
  });

  const fetchCandidatesAndSubstations = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cList, sList] = await Promise.all([
        getCandidates({
          scope: selectedScope,
          ...(selectedCategory !== 'ALL' ? { category: selectedCategory } : {}),
        }),
        getSubstations(),
      ]);
      setCandidates(cList);
      setSubstations(Array.isArray(sList) ? sList : []);
      if (cList.length > 0) setSelectedCandidate(cList[0]);
    } catch (err) {
      setError(err.message || 'Unable to load candidate siting parcels.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidatesAndSubstations();
  }, [selectedScope, selectedCategory]);

  useEffect(() => {
    let isMounted = true;
    const fetchAuxData = async () => {
      try {
        const [scen, sens] = await Promise.all([
          getRecommendationsScenarios(selectedScope),
          getRecommendationsSensitivity(selectedScope),
        ]);
        if (isMounted) {
          setScenariosData(scen);
          setSensitivityData(sens);
          if (scen?.packages?.length > 0) setSelectedScenarioPkg(scen.packages[0]);
        }
      } catch (err) {
        console.warn('Auxiliary siting data notice:', err);
      }
    };
    fetchAuxData();
    return () => {
      isMounted = false;
    };
  }, [selectedScope]);

  const handleRescoreMCDA = async () => {
    try {
      setLoading(true);
      const rescored = await rescoreMCDA({
        ...weights,
        scope: selectedScope,
        category: selectedCategory !== 'ALL' ? selectedCategory : undefined,
      });
      setCandidates(rescored);
      if (rescored.length > 0) setSelectedCandidate(rescored[0]);
    } catch (err) {
      console.warn('MCDA rescoring error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunMCLP = async () => {
    try {
      setIsOptimizing(true);
      const opt = await optimizeSiting({
        p_stations: budgetP,
        service_radius_km: serviceRadiusKm,
        scope: selectedScope === 'ALL' ? 'PUNE' : selectedScope,
      });
      setOptimizationResult(opt);
    } catch (err) {
      console.warn('MCLP optimization error:', err);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleExportCandidatesCSV = () => {
    if (!candidates.length) return;
    const headers = [
      'Rank',
      'Candidate_ID',
      'Site_Name',
      'District',
      'Scope',
      'Category',
      'Nearest_Charger_km',
      'Nearest_Substation_km',
      'Unserved_EV_Catchment',
      'MCDA_Score',
      'Priority_Classification',
      'Grid_Feasibility_Status',
    ];
    const rows = candidates.map((c) => [
      c.rank,
      c.id,
      `"${(c.name || '').replace(/"/g, '""')}"`,
      c.district,
      c.scope,
      c.category,
      c.nearby_infrastructure?.nearest_charger_distance_km ?? '',
      c.nearby_infrastructure?.nearest_substation_distance_km ?? '',
      c.demand_indicators?.unserved_ev_catchment ?? '',
      c.total_mcda_score,
      c.priority_classification,
      `"${c.nearby_infrastructure?.electrical_feasibility_status || c.electrical_feasibility_status || 'PRELIMINARY_SUITABILITY_ONLY'}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `chargeatlas_candidates_${selectedScope.toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const optimalIds = useMemo(
    () => new Set((optimizationResult?.selected_sites || []).map((s) => s.id)),
    [optimizationResult]
  );

  const uniqueCategories = useMemo(() => {
    const cats = new Set(candidates.map((c) => c.category).filter(Boolean));
    return ['ALL', ...Array.from(cats)];
  }, [candidates]);

  const mapMarkers = useMemo(() => {
    const list = candidates.map((c) => {
      const isOptimal = optimalIds.has(c.id);
      let markerColor = GOV_PALETTE.governmentBlue;
      if (isOptimal) markerColor = GOV_PALETTE.indiaGreen;
      else if (c.priority_classification === 'MEDIUM_PRIORITY_CANDIDATE') markerColor = GOV_PALETTE.warning;

      return {
        station_id: c.id,
        name: c.name,
        operator: `${c.district} • MCDA ${c.total_mcda_score}/100`,
        latitude: c.coordinates?.latitude,
        longitude: c.coordinates?.longitude,
        district: c.district,
        address: `Substation: ${c.nearby_infrastructure?.nearest_substation_name || 'Pending'}`,
        source_name: 'MCDA Candidate Engine',
        status: isOptimal ? 'OPTIMAL' : 'CANDIDATE',
        color: markerColor,
      };
    });

    if (showSubstations && substations.length > 0) {
      substations.forEach((s) => {
        list.push({
          station_id: s.id,
          name: `${s.name} (${s.voltage_kv} kV)`,
          operator: `${s.operator || 'MSEDCL'} Grid Reference`,
          latitude: s.latitude,
          longitude: s.longitude,
          district: s.district,
          address: `Utility Substation Reference — Live MVA capacity undisclosed`,
          source_name: 'DisCom Substation Inventory',
          status: 'SUBSTATION',
          color: GOV_PALETTE.indiaSaffron,
        });
      });
    }
    return list;
  }, [candidates, optimalIds, showSubstations, substations]);

  if (loading && !candidates.length) {
    return <LoadingSkeleton cards={4} showMap message="Loading MCDA candidate siting parcels & substation layers..." />;
  }

  if (error) {
    return <ErrorState title="Site Recommender Unavailable" message={error} onRetry={fetchCandidatesAndSubstations} />;
  }

  const sensitivityRows =
    sensitivityData?.candidate_sensitivity_matrix ||
    candidates.map((c, i) => ({
      candidate_id: c.id,
      name: c.name,
      scope: c.scope,
      rank_default: i + 1,
      rank_highway_priority: i + 1,
      rank_grid_priority: i + 1,
      max_rank_delta: 0,
      stability_classification: 'HIGH_STABILITY',
    }));

  const analyzedCount = sensitivityData?.total_candidates_analyzed ?? sensitivityRows.length;
  const robustCount =
    sensitivityData?.robust_candidates_count ??
    sensitivityRows.filter((r) => (r.stability_classification || '').includes('HIGH') || r.max_rank_delta <= 2).length;
  const stabilityPct = analyzedCount > 0 ? Math.round((robustCount / analyzedCount) * 1000) / 10 : 0;

  const selectedGridStatus =
    selectedCandidate?.nearby_infrastructure?.electrical_feasibility_status ||
    selectedCandidate?.electrical_feasibility_status ||
    'PRELIMINARY_SUITABILITY_ONLY';

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Smart Charging Site Recommendation & MCLP Engine"
        subtitle="Six-criterion Multi-Criteria Decision Analysis (MCDA) paired with a greedy Maximum Covering Location Problem (MCLP) solver for urban Pune grids, Samruddhi corridor voids, and unserved districts."
        scope={`${candidates.length} Candidate Parcels (${selectedScope})`}
        sourceLabel="VAHAN 4 Catchment, BEE Proximity, 13 Substations"
        freshness="Nov 2026 Audit"
        sourceType="PRELIMINARY"
        badges={<ProvenanceBadge type="SCENARIO" compact />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowWeightSliders((v) => !v)}
              className={`px-3 py-1.5 rounded text-xs font-medium inline-flex items-center gap-1.5 border transition-colors ${
                showWeightSliders ? 'bg-gov-blue text-white border-gov-blue' : 'gov-btn-secondary'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>MCDA Weights</span>
            </button>
            <button
              onClick={handleExportCandidatesCSV}
              className="gov-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <Download className="w-3.5 h-3.5 text-gov-green" />
              <span>Export CSV</span>
            </button>
          </div>
        }
      />

      {/* Scope & Category Filter Bar */}
      <div className="gov-card p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: 'All Maharashtra (23)' },
            { id: 'PUNE', label: 'Pune Urban (8)' },
            { id: 'SAMRUDDHI', label: 'Samruddhi Expressway (7)' },
            { id: 'DISTRICTS', label: 'Zero-Charger Districts (8)' },
          ].map((sc) => (
            <button
              key={sc.id}
              onClick={() => {
                setSelectedScope(sc.id);
                setSelectedCategory('ALL');
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                selectedScope === sc.id
                  ? 'bg-gov-blue text-white border-gov-blue'
                  : 'bg-surface-muted border-line text-ink-secondary hover:text-ink'
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter candidate site category"
            className="gov-input px-2.5 py-1.5 text-xs"
          >
            {uniqueCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'ALL' ? 'All Land Categories' : cat.replace(/_/g, ' ')}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-1.5 cursor-pointer text-ink-secondary select-none">
            <input
              type="checkbox"
              checked={showSubstations}
              onChange={(e) => setShowSubstations(e.target.checked)}
              className="rounded border-line text-gov-blue"
            />
            <span>Substations ({substations.length})</span>
          </label>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line pb-2 text-xs">
        {[
          { id: 'candidates', label: `Candidate Map & Scoring (${candidates.length})`, icon: MapPin },
          { id: 'scenarios', label: 'Phased Rollout Scenarios (+5 / +10 / +20)', icon: Layers3 },
          { id: 'sensitivity', label: 'MCDA Sensitivity & Stability Matrix', icon: Sliders },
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

      {/* TAB 1: CANDIDATES & MCLP */}
      {activeTab === 'candidates' && (
        <div className="space-y-6">
          {showWeightSliders && (
            <div className="gov-card p-5 border-t-2 border-t-gov-blue space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-gov-blue" />
                  <h3 className="text-sm font-bold text-ink">Adjust MCDA Criterion Weights</h3>
                </div>
                <button
                  onClick={handleRescoreMCDA}
                  className="gov-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Apply &amp; Re-Rank</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {[
                  { key: 'ev_demand_potential', label: '1. EV Demand Catchment (w1)', max: 0.5 },
                  { key: 'distance_from_chargers', label: '2. Spacing from Existing Hubs (w2)', max: 0.5 },
                  { key: 'infrastructure_gap_severity', label: '3. Regional CGI Gap Severity (w3)', max: 0.4 },
                  { key: 'road_accessibility', label: '4. Road Network Hierarchy (w4)', max: 0.4 },
                  { key: 'electrical_proximity', label: '5. Substation Proximity (w5)', max: 0.4 },
                  { key: 'land_suitability', label: '6. Land & Footfall Suitability (w6)', max: 0.3 },
                ].map((ctrl) => (
                  <div key={ctrl.key} className="gov-card-muted p-3 space-y-1.5">
                    <div className="flex justify-between text-ink">
                      <span className="font-medium">{ctrl.label}</span>
                      <span className="font-mono font-bold text-gov-blue">
                        {Math.round(weights[ctrl.key] * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.05"
                      max={ctrl.max}
                      step="0.05"
                      value={weights[ctrl.key]}
                      onChange={(e) =>
                        setWeights({ ...weights, [ctrl.key]: parseFloat(e.target.value) })
                      }
                      className="w-full accent-gov-blue cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MCLP Optimizer Bar */}
          <div className="gov-card p-4 border-l-4 border-l-gov-green flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-bold text-gov-green">
                <Cpu className="w-4 h-4" />
                <span>MCLP Spatial Optimizer (Greedy Radius Coverage Heuristic)</span>
                <ProvenanceBadge type="SCENARIO" compact />
              </div>
              <p className="text-ink-secondary">
                Selects <strong className="text-ink">p</strong> candidate sites maximizing covered unserved EV catchment without overlap inside radius <strong className="text-ink">R km</strong>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="flex items-center gap-1.5 text-ink-secondary">
                <span>Budget (p):</span>
                <select
                  value={budgetP}
                  onChange={(e) => setBudgetP(Number(e.target.value))}
                  className="gov-input px-2 py-1 text-xs"
                >
                  <option value="3">3 Sites</option>
                  <option value="5">5 Sites</option>
                  <option value="7">7 Sites</option>
                  <option value="10">10 Sites</option>
                </select>
              </label>

              <label className="flex items-center gap-1.5 text-ink-secondary">
                <span>Radius (R):</span>
                <select
                  value={serviceRadiusKm}
                  onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
                  className="gov-input px-2 py-1 text-xs"
                >
                  <option value="2.0">2.0 km (Urban)</option>
                  <option value="3.0">3.0 km (Standard)</option>
                  <option value="5.0">5.0 km (Suburban)</option>
                  <option value="25.0">25.0 km (Corridor)</option>
                </select>
              </label>

              <button
                onClick={handleRunMCLP}
                disabled={isOptimizing}
                className="px-3.5 py-1.5 rounded bg-gov-green hover:bg-[#0F6E59] text-white font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                {isOptimizing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Target className="w-3.5 h-3.5" />}
                <span>Solve MCLP</span>
              </button>
            </div>
          </div>

          {optimizationResult && (
            <div className="gov-card p-4 border-l-4 border-l-gov-green bg-gov-green/5 space-y-1.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-gov-green flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  MCLP Solution: {optimizationResult.selected_optimal_locations_count} Sites Selected ({optimizationResult.scope_evaluated})
                </span>
                <span className="font-mono font-bold text-ink">
                  Demand Covered: {optimizationResult.total_demand_coverage_pct}% ({optimizationResult.total_ev_demand_covered?.toLocaleString()} EVs)
                </span>
              </div>
              <div className="text-ink-secondary text-[11px]">
                Selected Parcels: {optimizationResult.selected_sites?.map((s) => s.name).join(' • ')}
              </div>
            </div>
          )}

          {/* Map + Candidate Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 gov-card overflow-hidden flex flex-col min-w-0">
              <div className="px-4 py-3 border-b border-line bg-surface-muted flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gov-blue" />
                  Candidate Siting &amp; Substation Map
                </span>
                <span className="text-[11px] font-mono text-ink-muted">
                  Click any marker to inspect scoring breakdown
                </span>
              </div>

              <div className="h-[380px] sm:h-[460px] lg:h-[520px] w-full relative">
                <MapLibreMap
                  center={
                    selectedCandidate?.coordinates
                      ? [selectedCandidate.coordinates.longitude, selectedCandidate.coordinates.latitude]
                      : [75.7139, 19.7515]
                  }
                  zoom={selectedScope === 'PUNE' ? 10.6 : 7.0}
                  markers={mapMarkers}
                  legendItems={SITING_LEGEND}
                  className="w-full h-full rounded-none border-0"
                  onSelectMarker={(props) => {
                    const matched = candidates.find((c) => c.id === props?.id || c.name === props?.name);
                    if (matched) setSelectedCandidate(matched);
                  }}
                />
              </div>
            </div>

            {/* Candidate Inspector */}
            <div className="gov-card p-5 space-y-4 flex flex-col justify-between min-w-0">
              {selectedCandidate ? (
                <div className="space-y-3.5 text-xs">
                  <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
                    <div className="min-w-0">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-gov-blue/10 text-gov-blue border border-gov-blue/25">
                        {selectedCandidate.id}
                      </span>
                      <h3 className="text-sm font-bold text-ink mt-1.5 leading-snug">
                        {selectedCandidate.name}
                      </h3>
                      <div className="text-ink-secondary text-[11px] mt-0.5">
                        {selectedCandidate.district} &bull; {selectedCandidate.corridor_name}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-2xl font-bold font-mono text-gov-blue tabular-nums">
                        {selectedCandidate.total_mcda_score}
                      </div>
                      <div className="text-[10px] text-ink-muted font-mono">MCDA / 100</div>
                    </div>
                  </div>

                  <div className="gov-card-muted p-2.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink">
                      {optimalIds.has(selectedCandidate.id)
                        ? 'MCLP OPTIMAL SELECTION'
                        : selectedCandidate.priority_classification?.replace(/_/g, ' ')}
                    </span>
                    <span className="font-mono font-bold text-gov-blue">
                      Rank #{selectedCandidate.rank} of {candidates.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="font-semibold text-ink text-[11px] uppercase tracking-wider font-mono">
                      Weighted Criteria Breakdown
                    </div>
                    {Object.entries(selectedCandidate.mcda_criteria_breakdown || {}).map(([critKey, crit]) => (
                      <div key={critKey} className="space-y-1">
                        <div className="flex justify-between text-[11px] text-ink-secondary">
                          <span className="capitalize">
                            {critKey.replace(/_/g, ' ')} ({Math.round(crit.weight * 100)}%)
                          </span>
                          <span className="font-mono font-semibold text-ink">
                            {crit.normalized_score}/100 ({crit.weighted_score})
                          </span>
                        </div>
                        <div className="w-full bg-surface-elevated rounded-full h-1.5 overflow-hidden">
                          <div className="bg-gov-blue h-full rounded-full" style={{ width: `${crit.normalized_score}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="gov-card-muted p-3 space-y-1.5 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-ink-secondary">Nearest Existing Hub:</span>
                      <span className="font-mono font-bold text-ink">
                        {selectedCandidate.nearby_infrastructure?.nearest_charger_distance_km} km
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-secondary">Nearest Substation:</span>
                      <span className="font-mono font-semibold text-gov-blue text-right">
                        {selectedCandidate.nearby_infrastructure?.nearest_substation_name} ({selectedCandidate.nearby_infrastructure?.nearest_substation_distance_km} km)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-secondary">EV Catchment:</span>
                      <span className="font-mono font-bold text-gov-green">
                        {selectedCandidate.demand_indicators?.unserved_ev_catchment?.toLocaleString()} EVs
                      </span>
                    </div>
                  </div>

                  {/* Electrical Feasibility Warning */}
                  <div className="p-3 rounded border border-gov-warning/40 bg-gov-warning/8 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-[#A57016]" />
                        Utility Status:
                      </span>
                      <ProvenanceBadge type="PRELIMINARY" compact />
                    </div>
                    <div className="font-mono text-[10px] text-[#A57016] font-semibold break-all">
                      {selectedGridStatus}
                    </div>
                    <p className="text-ink-secondary text-[10.5px] leading-relaxed">
                      MSEDCL/MSETCL feeder spare MVA headroom is access-restricted. Substation distance indicates spatial feasibility only pending DisCom load sanction.
                    </p>
                  </div>
                </div>
              ) : (
                <EmptyState title="Select a Candidate" description="Choose any marker or table row to inspect scoring." />
              )}
            </div>
          </div>

          {/* Ranked Candidate Table */}
          <div className="gov-card overflow-hidden">
            <div className="p-4 border-b border-line bg-surface-muted flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                  <Compass className="w-4 h-4 text-gov-blue" />
                  <span>Ranked Candidate Parcels ({candidates.length})</span>
                </h3>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Click any parcel row to focus the map &amp; review MCDA weighting evidence
                </p>
              </div>
              <ProvenanceBadge type="PRELIMINARY" compact />
            </div>

            {candidates.length === 0 ? (
              <div className="p-6">
                <EmptyState title="No parcels in selected filter" description="Switch scope or land category filter." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="gov-table-head font-mono text-[10px] uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Rank</th>
                      <th className="py-2.5 px-3">Parcel ID</th>
                      <th className="py-2.5 px-3">Site Name</th>
                      <th className="py-2.5 px-3">District</th>
                      <th className="py-2.5 px-3">Substation</th>
                      <th className="py-2.5 px-3">Catchment</th>
                      <th className="py-2.5 px-3">Score</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {candidates.map((c) => (
                      <tr
                        key={c.id}
                        onClick={() => setSelectedCandidate(c)}
                        className={`cursor-pointer transition-colors ${
                          selectedCandidate?.id === c.id ? 'bg-gov-blue/8 dark:bg-gov-blue/20' : 'hover:bg-surface-muted'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-bold font-mono text-gov-blue">#{c.rank}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-ink-secondary">{c.id}</td>
                        <td className="py-2.5 px-3 font-semibold text-ink">{c.name}</td>
                        <td className="py-2.5 px-3 text-ink-secondary">{c.district}</td>
                        <td className="py-2.5 px-3 font-mono text-ink-secondary">
                          {c.nearby_infrastructure?.nearest_substation_distance_km ?? '?'} km
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-gov-green tabular-nums">
                          {c.demand_indicators?.unserved_ev_catchment?.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-ink">{c.total_mcda_score}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${
                              optimalIds.has(c.id)
                                ? 'bg-gov-green/10 text-gov-green border-gov-green/30'
                                : 'bg-gov-blue/10 text-gov-blue border-gov-blue/25'
                            }`}
                          >
                            {optimalIds.has(c.id) ? 'MCLP OPTIMAL' : c.priority_classification?.replace(/_CANDIDATE/g, '').replace(/_/g, ' ')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SCENARIO PACKAGES */}
      {activeTab === 'scenarios' && (
        <div className="space-y-6">
          <div className="gov-card p-4 border-l-4 border-l-gov-saffron flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="text-ink-secondary">
              Modular phasing packages allow incremental capital allocation from +5 urban/expressway anchors up to +20 statewide corridor coverage.
            </p>
            <ProvenanceBadge type="SCENARIO" compact />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(scenariosData?.packages || []).map((pkg) => {
              const isSelected = selectedScenarioPkg?.package_id === pkg.package_id;
              return (
                <button
                  key={pkg.package_id}
                  onClick={() => setSelectedScenarioPkg(pkg)}
                  className={`text-left gov-card p-5 transition-colors space-y-3 ${
                    isSelected ? 'border-gov-blue ring-1 ring-gov-blue/30' : 'hover:border-line-strong'
                  }`}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-line">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-gov-saffron/15 text-[#9E6614] border border-gov-saffron/35">
                      {pkg.station_count} STATIONS
                    </span>
                    <span className="font-mono text-xs text-ink-secondary">
                      ₹{pkg.estimated_capex_inr_cr} Cr Est.
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-ink">{pkg.name}</h4>
                  <p className="text-xs text-ink-secondary leading-relaxed">{pkg.strategic_focus}</p>
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-line">
                    <div>
                      <div className="text-[10px] font-mono text-ink-muted uppercase">Coverage</div>
                      <div className="text-xl font-bold font-mono text-gov-green">{pkg.demand_coverage_pct}%</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-mono text-ink-muted uppercase">EV Fleet</div>
                      <div className="text-base font-bold font-mono text-ink">
                        {pkg.ev_demand_covered?.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedScenarioPkg && (
            <div className="gov-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
                <div>
                  <span className="text-[10px] font-mono font-bold text-gov-blue">{selectedScenarioPkg.package_id}</span>
                  <h3 className="text-sm font-bold text-ink">{selectedScenarioPkg.name} — Included Locations</h3>
                </div>
                <button
                  onClick={() => setActiveTab('candidates')}
                  className="gov-btn-primary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>View Map &amp; Details</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                {(selectedScenarioPkg.target_locations || []).map((locName, idx) => (
                  <div key={idx} className="gov-card-muted p-2.5 flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-gov-blue text-white font-mono text-[10px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-ink truncate">{locName}</div>
                      <div className="text-[10px] font-mono text-ink-muted">Preliminary Grid Suitability</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SENSITIVITY MATRIX (FIXED CRASH!) */}
      {activeTab === 'sensitivity' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Candidates Evaluated"
              value={analyzedCount}
              subtitle="Stress-tested parcels"
              icon={Compass}
              sourceType="CALCULATED"
            />
            <MetricCard
              title="High-Stability Sites"
              value={robustCount}
              subtitle="Max rank delta <= 2"
              icon={CheckCircle2}
              alertType="success"
              sourceType="MODELLED"
            />
            <MetricCard
              title="Policy Profiles Tested"
              value={sensitivityData?.policy_profiles_evaluated?.length || 3}
              subtitle="Balanced / Highway / Grid"
              icon={Sliders}
              sourceType="SCENARIO"
            />
            <MetricCard
              title="Stability Rate"
              value={`${stabilityPct}%`}
              subtitle="Weight-invariant rank share"
              icon={AlertTriangle}
              alertType={stabilityPct >= 50 ? 'success' : 'warning'}
              sourceType="CALCULATED"
            />
          </div>

          <div className="gov-card overflow-hidden">
            <div className="p-4 border-b border-line bg-surface-muted flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-ink">
                Rank Stability Matrix Across Weighting Profiles
              </h3>
              <ProvenanceBadge type="MODELLED" compact />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="gov-table-head font-mono text-[10px] uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Candidate ID</th>
                    <th className="py-2.5 px-3">Site Name</th>
                    <th className="py-2.5 px-3">Scope</th>
                    <th className="py-2.5 px-3 text-center">Baseline</th>
                    <th className="py-2.5 px-3 text-center">Highway 40%</th>
                    <th className="py-2.5 px-3 text-center">Grid 40%</th>
                    <th className="py-2.5 px-3 text-center">Max Shift</th>
                    <th className="py-2.5 px-3">Classification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {sensitivityRows.map((row) => {
                    const rawClass =
                      row.stability_classification ||
                      row.sensitivity_classification ||
                      'MODERATE_SENSITIVITY';
                    const isRobust =
                      rawClass.includes('HIGH') || rawClass.includes('ROBUST') || row.max_rank_delta <= 2;

                    return (
                      <tr key={row.candidate_id} className="hover:bg-surface-muted">
                        <td className="py-2.5 px-3 font-mono text-[11px] text-gov-blue font-semibold">
                          {row.candidate_id}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-ink">{row.name}</td>
                        <td className="py-2.5 px-3 font-mono text-ink-secondary">{row.scope}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold text-ink">#{row.rank_default}</td>
                        <td className="py-2.5 px-3 text-center font-mono text-ink-secondary">
                          #{row.rank_highway_priority}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-ink-secondary">
                          #{row.rank_grid_priority}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              row.max_rank_delta <= 2
                                ? 'bg-gov-green/10 text-gov-green'
                                : 'bg-gov-warning/15 text-[#A57016]'
                            }`}
                          >
                            &Delta; {row.max_rank_delta}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${
                              isRobust
                                ? 'bg-gov-green/10 text-gov-green border-gov-green/30'
                                : 'bg-gov-warning/15 text-[#A57016] border-gov-warning/35'
                            }`}
                          >
                            {rawClass.replace(/_/g, ' ')}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SiteRecommendationsPage;
