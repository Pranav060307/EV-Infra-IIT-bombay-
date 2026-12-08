import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Crosshair,
  AlertTriangle,
  Info,
  RefreshCw,
  Download,
  Compass,
  Grid,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { getPuneUrbanSummary, getPuneUrbanGrid, getVerifiedStations } from '../services/api';
import MapLibreMap from '../components/common/MapLibreMap';
import PageHeader from '../components/common/PageHeader';
import MetricCard from '../components/common/MetricCard';
import ProvenanceBadge from '../components/common/ProvenanceBadge';
import { LoadingSkeleton, ErrorState, EmptyState } from '../components/common/StatusStates';
import { GOV_PALETTE } from '../theme/tokens';

const PUNE_LEGEND = [
  { color: GOV_PALETTE.indiaGreen, label: 'Cell Contains Charging Station (10)' },
  { color: GOV_PALETTE.warning, label: 'Adjacent Catchment <= 1 km (20)' },
  { color: GOV_PALETTE.danger, label: 'Unserved Deficit > 1 km (577)' },
  { color: GOV_PALETTE.governmentBlue, label: 'Verified Public Charging Hubs' },
];

export const PuneAnalysisPage = () => {
  const [loadingGrid, setLoadingGrid] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [summaryData, setSummaryData] = useState(null);
  const [gridData, setGridData] = useState(null);
  const [stations, setStations] = useState([]);
  const [selectedCell, setSelectedCell] = useState(null);
  const [filterMode, setFilterMode] = useState('ALL');

  const loadData = useCallback(async (forceRefresh = false) => {
    try {
      if (forceRefresh) setRefreshing(true);
      setError(null);

      const [sumRes, stRes, gridRes] = await Promise.allSettled([
        getPuneUrbanSummary(1000.0),
        getVerifiedStations({ district: 'Pune' }),
        getPuneUrbanGrid(1000.0, forceRefresh),
      ]);

      if (gridRes.status === 'rejected' && sumRes.status === 'rejected') {
        throw new Error('Failed to load Pune 1 km² micro-grid analysis.');
      }

      if (sumRes.status === 'fulfilled') {
        setSummaryData(sumRes.value);
      }

      if (stRes.status === 'fulfilled') {
        setStations(stRes.value?.features || []);
      }

      if (gridRes.status === 'fulfilled') {
        const g = gridRes.value;
        setGridData(g);
        if (g?.grid_geojson?.features?.length > 0) {
          setSelectedCell((prev) => prev || g.grid_geojson.features[0].properties);
        }
        if (sumRes.status === 'rejected' && g?.mop_policy_evaluation) {
          setSummaryData({
            mop_policy_evaluation: g.mop_policy_evaluation,
            summary: g.summary,
            total_grid_cells: g.total_grid_cells,
          });
        }
      }
    } catch (err) {
      setError(err.message || 'Unable to load Pune urban grid datasets.');
    } finally {
      setLoadingGrid(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const displayedGeoJSON = useMemo(() => {
    if (!gridData?.grid_geojson) return null;
    if (filterMode === 'ALL') return gridData.grid_geojson;

    const filtered = gridData.grid_geojson.features.filter((f) => {
      const stCount = f.properties.station_count || 0;
      if (filterMode === 'COMPLIANT') return stCount >= 1;
      if (filterMode === 'DEFICIT') return stCount === 0;
      return true;
    });
    return { type: 'FeatureCollection', features: filtered };
  }, [gridData, filterMode]);

  const layerConfig = useMemo(
    () => ({
      fill: {
        'fill-color': [
          'case',
          ['>=', ['get', 'station_count'], 1],
          GOV_PALETTE.indiaGreen,
          ['<=', ['get', 'nearest_station_distance_m'], 1000],
          GOV_PALETTE.warning,
          GOV_PALETTE.danger,
        ],
        'fill-opacity': 0.36,
      },
      line: {
        'line-color': GOV_PALETTE.primaryNavy,
        'line-width': 0.75,
        'line-opacity': 0.65,
      },
    }),
    []
  );

  const stationMarkers = useMemo(() => {
    return (stations || []).map((f) => ({
      station_id: f.properties?.station_id,
      name: f.properties?.name || 'Pune Station',
      operator: f.properties?.operator || 'CPO',
      latitude: f.geometry?.coordinates?.[1],
      longitude: f.geometry?.coordinates?.[0],
      power_kw: f.properties?.total_power_kw,
      points: f.properties?.total_charging_points,
      address: f.properties?.address,
      district: f.properties?.district,
      color: GOV_PALETTE.governmentBlue,
    }));
  }, [stations]);

  const getRoadMetrics = (cell) => {
    if (!cell) return { roadKm: null, peakMin: null, offpeakMin: null };
    const roadKm =
      cell.road_distance_estimate_km ??
      (cell.road_distance_est_m ? cell.road_distance_est_m / 1000 : null) ??
      (cell.nearest_station_distance_m ? Math.round(((cell.nearest_station_distance_m * 1.32) / 1000) * 100) / 100 : null);
    const peakMin =
      cell.road_travel_time_peak_min ??
      cell.peak_travel_time_min ??
      (roadKm !== null ? Math.round(((roadKm / 22.0) * 60) * 10) / 10 : null);
    const offpeakMin =
      cell.road_travel_time_offpeak_min ??
      cell.offpeak_travel_time_min ??
      (roadKm !== null ? Math.round(((roadKm / 35.0) * 60) * 10) / 10 : null);
    return { roadKm, peakMin, offpeakMin };
  };

  const handleExportGridCSV = () => {
    if (!gridData?.grid_geojson?.features) return;
    const headers = [
      'Cell_ID',
      'Area_sqkm',
      'Station_Count',
      'Charging_Points',
      'Total_Power_kW',
      'Euclidean_Distance_m',
      'Road_Distance_Est_km',
      'Peak_Travel_Time_min',
      'Offpeak_Travel_Time_min',
      'Accessibility_Tier',
      'CGI_Score',
      'MoP_Status',
    ];
    const rows = gridData.grid_geojson.features.map((f) => {
      const p = f.properties;
      const { roadKm, peakMin, offpeakMin } = getRoadMetrics(p);
      return [
        p.cell_id,
        p.cell_area_sqkm || 1.0,
        p.station_count || 0,
        p.charging_point_count || 0,
        p.total_power_kw || 0,
        p.nearest_station_distance_m || '',
        roadKm ?? '',
        peakMin ?? '',
        offpeakMin ?? '',
        `"${p.accessibility_tier || ''}"`,
        p.cgi_score || '',
        `"${p.mop_policy_status || ''}"`,
      ];
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'pune_urban_1km_grid_cells.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loadingGrid && !summaryData) {
    return <LoadingSkeleton cards={4} showMap message="Tessellating Pune 1 km x 1 km UTM 43N urban grid..." />;
  }

  if (error) {
    return <ErrorState title="Pune Micro-Grid Error" message={error} onRetry={() => loadData(false)} />;
  }

  const policyEval = summaryData?.mop_policy_evaluation || gridData?.mop_policy_evaluation;
  const summaryStats = summaryData?.summary || gridData?.summary;
  const totalCells = summaryData?.total_grid_cells || gridData?.total_grid_cells || 607;
  const multiAcc = summaryStats?.multi_level_accessibility;
  const selectedRoad = getRoadMetrics(selectedCell);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Pune Urban 1 km × 1 km Micro-Grid Analysis"
        subtitle="Projected UTM Zone 43N (EPSG:32643) fishnet grid tessellation across 516.18 km² of PMC & PCMC evaluating Ministry of Power Clause 11(1)(a) FY 2029–30 urban density readiness."
        scope="Pune & Pimpri-Chinchwad (607 Cells, UTM 43N)"
        sourceLabel="PMC/PCMC Boundary, BEE EV Yatra, MoP Sept 2024"
        freshness="Oct 2024 Snapshot"
        sourceType="CALCULATED"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="gov-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-gov-blue ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Refreshing...' : 'Recalculate'}</span>
            </button>
            <button
              onClick={handleExportGridCSV}
              className="gov-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <Download className="w-3.5 h-3.5 text-gov-green" />
              <span>Export CSV</span>
            </button>
            <div className="flex items-center rounded border border-line bg-surface p-0.5 text-xs">
              <button
                onClick={() => setFilterMode('ALL')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  filterMode === 'ALL' ? 'bg-gov-blue text-white font-semibold' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                All ({totalCells})
              </button>
              <button
                onClick={() => setFilterMode('DEFICIT')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  filterMode === 'DEFICIT' ? 'bg-gov-danger text-white font-semibold' : 'text-ink-secondary hover:text-gov-danger'
                }`}
              >
                Deficit
              </button>
              <button
                onClick={() => setFilterMode('COMPLIANT')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  filterMode === 'COMPLIANT' ? 'bg-gov-green text-white font-semibold' : 'text-ink-secondary hover:text-gov-green'
                }`}
              >
                Compliant
              </button>
            </div>
          </div>
        }
      />

      {/* MoP Benchmark Notice */}
      <div className="gov-card p-4 border-l-4 border-l-gov-blue flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-gov-blue">
            <Info className="w-4 h-4 shrink-0" />
            <span>MoP September 2024 Clause 11(1)(a) — Urban 1 km × 1 km Siting Target (FY 2029–30)</span>
          </div>
          <p className="text-xs text-ink-secondary leading-relaxed">
            Cells currently without a station represent infrastructure expansion priorities toward FY 2029–30 benchmarks rather than immediate legal non-compliance.
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <div className="text-[10px] font-mono uppercase text-ink-muted">Effective &le;1 km Reach</div>
            <div className="text-2xl font-bold font-mono text-gov-danger tabular-nums">
              {policyEval?.effective_service_radius_compliance_pct ?? 4.9}%
            </div>
          </div>
          <ProvenanceBadge type="CALCULATED" compact />
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Urban Grid Cells"
          scope="516.18 km² Territory"
          value={totalCells}
          unit="cells"
          icon={Grid}
          sourceType="CALCULATED"
          sourceLabel="UTM 43N"
        />
        <MetricCard
          title="Cells with Direct Station"
          scope="Direct Grid Compliance"
          value={policyEval?.cells_with_charging_station ?? 10}
          unit={`(${summaryStats?.direct_coverage_percentage ?? 1.65}%)`}
          icon={CheckCircle2}
          alertType="success"
          sourceType="OBSERVED"
          sourceLabel="BEE EV Yatra"
        />
        <MetricCard
          title="Adjacent < 1 km Radius"
          scope="Buffer Catchment"
          value={policyEval?.cells_with_adjacent_charger_under_1km ?? 20}
          unit="cells"
          icon={Zap}
          alertType="warning"
          sourceType="CALCULATED"
          sourceLabel="Euclidean 1 km"
        />
        <MetricCard
          title="Unserved Cells (> 1 km)"
          scope="Expansion Priority"
          value={policyEval?.unserved_cells_over_1km ?? 577}
          unit={`(${summaryStats?.unserved_deficit_percentage ?? 95.06}%)`}
          icon={AlertTriangle}
          alertType="danger"
          sourceType="CALCULATED"
          sourceLabel="Priority Queue"
        />
      </div>

      {/* Multi-Level Accessibility Road Circuity Distribution */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-ink flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-gov-blue" />
            <span>Modelled Road Accessibility Tiers (1.32x PMC Urban Circuity)</span>
            <ProvenanceBadge type="MODELLED" compact />
          </span>
          <span className="text-ink-muted font-mono text-[11px]">
            Peak 22 km/h &bull; Off-Peak 35 km/h
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              title: 'Direct Access (< 1 km)',
              pct: multiAcc?.direct_walking_under_1km?.pct ?? 2.8,
              cells: multiAcc?.direct_walking_under_1km?.cells ?? 17,
              timing: '<= 3.6 min off-peak / 5.7 min peak',
              accent: 'border-t-2 border-t-gov-green text-gov-green',
            },
            {
              title: 'Neighborhood (1–3 km)',
              pct: multiAcc?.urban_neighborhood_1_to_3km?.pct ?? 22.2,
              cells: multiAcc?.urban_neighborhood_1_to_3km?.cells ?? 135,
              timing: '3.6–10.8 min off-peak / 5.7–17.1 min peak',
              accent: 'border-t-2 border-t-gov-blue text-gov-blue',
            },
            {
              title: 'Extended Transit (3–5 km)',
              pct: multiAcc?.extended_transit_3_to_5km?.pct ?? 26.7,
              cells: multiAcc?.extended_transit_3_to_5km?.cells ?? 162,
              timing: '10.8–18.0 min off-peak / 17.1–28.5 min peak',
              accent: 'border-t-2 border-t-gov-warning text-[#A57016] dark:text-gov-saffron',
            },
            {
              title: 'Charging Deserts (> 5 km)',
              pct: multiAcc?.charging_deserts_over_5km?.pct ?? 48.3,
              cells: multiAcc?.charging_deserts_over_5km?.cells ?? 293,
              timing: '> 18.0 min off-peak / > 28.5 min peak',
              accent: 'border-t-2 border-t-gov-danger text-gov-danger',
            },
          ].map((tier) => (
            <div key={tier.title} className={`gov-card p-3.5 space-y-1 ${tier.accent.split(' ')[0]} ${tier.accent.split(' ')[1]}`}>
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className={tier.accent.split(' ').slice(2).join(' ')}>{tier.title}</span>
                <span className="font-mono font-bold text-ink">{tier.pct}%</span>
              </div>
              <div className="text-xl font-bold font-mono text-ink tabular-nums">
                {tier.cells} <span className="text-xs font-normal text-ink-muted">cells</span>
              </div>
              <div className="text-[10px] text-ink-muted font-mono">{tier.timing}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Micro-Grid Map & Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 gov-card overflow-hidden flex flex-col min-w-0">
          <div className="px-4 py-3 border-b border-line bg-surface-muted flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-gov-blue" />
              <span className="text-sm font-semibold text-ink">Pune 1 km × 1 km Micro-Grid Spatial Viewport</span>
            </div>
            <span className="text-[11px] font-mono text-ink-muted">
              Showing {displayedGeoJSON?.features?.length ?? totalCells} cells (Click cell to inspect)
            </span>
          </div>

          <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[490px]">
            {displayedGeoJSON ? (
              <MapLibreMap
                center={[73.8567, 18.5204]}
                zoom={10.8}
                geojsonData={displayedGeoJSON}
                layerConfig={layerConfig}
                markers={stationMarkers}
                legendItems={PUNE_LEGEND}
                className="w-full h-full rounded-none border-0"
                onSelectFeature={(props) => setSelectedCell(props)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-ink-muted text-xs font-mono bg-gov-map">
                Grid geometry unavailable
              </div>
            )}
          </div>
        </div>

        {/* Cell Inspector Panel */}
        <div className="gov-card p-5 flex flex-col justify-between space-y-4 min-w-0">
          {selectedCell ? (
            <div className="space-y-3.5">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-gov-blue font-semibold font-mono">
                  Micro-Grid Cell Inspector
                </span>
                <h3 className="text-xl font-bold font-mono text-ink mt-0.5">{selectedCell.cell_id}</h3>
                <div className="text-xs text-ink-muted">
                  Clipped Area: {selectedCell.cell_area_sqkm || '1.000'} km² &bull; EPSG:32643
                </div>
              </div>

              <div className="gov-card-muted p-3 space-y-1">
                <div className="text-[10px] font-mono uppercase text-ink-muted">MoP Clause 11(1)(a) Status</div>
                <div
                  className={`text-xs font-bold ${
                    selectedCell.station_count >= 1
                      ? 'text-gov-green'
                      : selectedCell.nearest_station_distance_m <= 1000
                      ? 'text-[#A57016]'
                      : 'text-gov-danger'
                  }`}
                >
                  {selectedCell.mop_policy_status || 'UNSERVED PLANNING CELL'}
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-ink-secondary">Stations Inside Cell:</span>
                  <span className="font-bold font-mono text-ink">{selectedCell.station_count ?? 0}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-ink-secondary">Charging Points:</span>
                  <span className="font-bold font-mono text-gov-blue">{selectedCell.charging_point_count ?? 0}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-ink-secondary">Euclidean Distance:</span>
                  <span className="font-bold font-mono text-ink">
                    {selectedCell.nearest_station_distance_m ? `${selectedCell.nearest_station_distance_m} m` : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-ink-secondary">Road Est. (1.32x):</span>
                  <span className="font-bold font-mono text-gov-blue">
                    {selectedRoad.roadKm !== null ? `${selectedRoad.roadKm} km` : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-ink-secondary">Travel Time (Peak / Off):</span>
                  <span className="font-bold font-mono text-ink">
                    {selectedRoad.peakMin !== null
                      ? `${selectedRoad.peakMin}m / ${selectedRoad.offpeakMin}m`
                      : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-ink-secondary">Accessibility Tier:</span>
                  <span className="font-mono text-ink-secondary text-[11px]">{selectedCell.accessibility_tier || 'N/A'}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-ink-secondary">Cell CGI Score:</span>
                  <span className="font-bold font-mono text-gov-danger">{selectedCell.cgi_score ?? 'N/A'} / 100</span>
                </div>
              </div>

              <div className="gov-card-muted p-3 text-xs text-ink-secondary">
                <strong className="text-ink">Siting Directive:</strong>{' '}
                {selectedCell.station_count === 0
                  ? 'Candidate target for Phase 5 urban infill MCDA / MCLP allocation.'
                  : 'Baseline cell coverage present; monitor DC fast-bay throughput.'}
              </div>
            </div>
          ) : (
            <EmptyState title="Click a Grid Cell" description="Select any 1 km² square on the map to view metrics." />
          )}

          <div className="pt-3 border-t border-line text-[10px] font-mono text-ink-muted flex items-center justify-between">
            <span>PMC + PCMC Spatial Mesh</span>
            <ProvenanceBadge type="CALCULATED" compact />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PuneAnalysisPage;
