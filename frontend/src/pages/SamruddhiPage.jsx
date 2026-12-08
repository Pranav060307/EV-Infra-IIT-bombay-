import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Milestone,
  Zap,
  Layers,
  Maximize2,
  Search,
  RefreshCw,
  Download,
  Gauge,
  AlertCircle,
  ChevronRight,
  Info,
} from 'lucide-react';
import { getSamruddhiCorridor } from '../services/api';
import MapLibreMap from '../components/common/MapLibreMap';
import PageHeader from '../components/common/PageHeader';
import MetricCard from '../components/common/MetricCard';
import ProvenanceBadge from '../components/common/ProvenanceBadge';
import { LoadingSkeleton, ErrorState, EmptyState } from '../components/common/StatusStates';
import { GOV_PALETTE } from '../theme/tokens';

const CORRIDOR_LEGEND = [
  { color: GOV_PALETTE.indiaGreen, label: 'BEE Verified Charging Hub' },
  { color: GOV_PALETTE.governmentBlue, label: 'Expressway Interchange (17)' },
  { color: GOV_PALETTE.indiaSaffron, label: '20 km Metric Catchment Buffer' },
];

export const SamruddhiPage = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [corridorData, setCorridorData] = useState(null);
  const [selectedSegment, setSelectedSegment] = useState(null);
  const [selectedInterchange, setSelectedInterchange] = useState(null);
  const [searchChainage, setSearchChainage] = useState('');

  const [layerVisibility, setLayerVisibility] = useState({
    buffer: true,
    stations: true,
    interchanges: true,
  });

  const [mapCenter, setMapCenter] = useState([76.242, 20.155]);
  const [mapZoom, setMapZoom] = useState(6.7);

  const loadCorridor = useCallback(async (forceRefresh = false) => {
    try {
      if (forceRefresh) setRefreshing(true);
      setError(null);
      const cData = await getSamruddhiCorridor(20.0, forceRefresh);
      setCorridorData(cData);
      if (cData?.segments_analysis?.length > 0) setSelectedSegment(cData.segments_analysis[0]);
      if (cData?.interchanges?.length > 0) setSelectedInterchange(cData.interchanges[0]);
    } catch (err) {
      setError(err.message || 'Failed to retrieve Samruddhi Mahamarg corridor analysis.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCorridor(false);
  }, [loadCorridor]);

  const filteredSegments = useMemo(() => {
    if (!corridorData?.segments_analysis) return [];
    if (!searchChainage.trim()) return corridorData.segments_analysis;
    const q = searchChainage.toLowerCase().trim();
    return corridorData.segments_analysis.filter(
      (seg) => seg.chainage_range.toLowerCase().includes(q) || String(seg.segment_index).includes(q)
    );
  }, [corridorData, searchChainage]);

  const layerConfig = useMemo(() => {
    if (!layerVisibility.buffer) return null;
    return {
      fill: { 'fill-color': GOV_PALETTE.indiaSaffron, 'fill-opacity': 0.16 },
      line: { 'line-color': GOV_PALETTE.indiaSaffron, 'line-width': 1.5, 'line-opacity': 0.85 },
    };
  }, [layerVisibility.buffer]);

  const markers = useMemo(() => {
    const m = [];
    if (layerVisibility.stations && corridorData?.verified_stations) {
      corridorData.verified_stations.forEach((st) => {
        m.push({
          station_id: st.station_id,
          name: st.name,
          operator: `${st.operator} • Km ${st.chainage_km}`,
          latitude: st.latitude,
          longitude: st.longitude,
          power_kw: st.total_power_kw,
          points: st.total_charging_points,
          source_name: 'BEE EV Yatra',
          color: GOV_PALETTE.indiaGreen,
        });
      });
    }
    if (layerVisibility.interchanges && corridorData?.interchanges) {
      corridorData.interchanges.forEach((ic) => {
        m.push({
          station_id: `IC-${ic.chainage_km}`,
          name: `${ic.name} (Km ${ic.chainage_km})`,
          operator: `${ic.district} • Substation: ${ic.substation_nearby ? 'Nearby (Prelim.)' : 'Pending Survey'}`,
          latitude: ic.lat,
          longitude: ic.lon,
          source_name: 'MSRDC Alignment',
          color: GOV_PALETTE.governmentBlue,
        });
      });
    }
    return m;
  }, [corridorData, layerVisibility]);

  const handleExportCorridorCSV = () => {
    if (!corridorData?.segments_analysis) return;
    const headers = [
      'Segment_Index',
      'Chainage_Range',
      'Start_km',
      'End_km',
      'Stations_Count',
      'Nearest_Station_km',
      'Heavy_Duty_240kW',
      'MoP_Compliance',
      'Directional_Carriageway_Access',
    ];
    const rows = corridorData.segments_analysis.map((s) => [
      s.segment_index,
      `"${s.chainage_range}"`,
      s.start_km,
      s.end_km,
      s.stations_count,
      s.nearest_station_km !== null ? s.nearest_station_km : '',
      `"${s.heavy_duty_fast_charging_compliance || ''}"`,
      `"${s.mop_compliance || ''}"`,
      `"${s.directional_carriageway_compliance || ''}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'samruddhi_20km_segments.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return <LoadingSkeleton cards={4} showMap message="Loading Samruddhi Mahamarg geodetic corridor datasets..." />;
  }

  if (error) {
    return <ErrorState title="Corridor Analysis Unavailable" message={error} onRetry={() => loadCorridor(false)} />;
  }

  const policyEval = corridorData?.policy_provisions_evaluation;
  const compliance20km = policyEval?.provision_1_spacing_20km?.compliance_percentage ?? 27.3;
  const deficitSegmentsCount = policyEval?.provision_1_spacing_20km?.deficit_segments ?? 24;
  const transitMetrics = corridorData?.expressway_travel_metrics;
  const bufferSens = corridorData?.lateral_buffer_sensitivity;
  const isSegment240Compliant =
    selectedSegment?.heavy_duty_fast_charging_compliance?.startsWith('COMPLIANT') || false;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Samruddhi Mahamarg Corridor Audit"
        subtitle="WGS-84 ellipsoidal corridor evaluation measuring 20 km wayside spacing, interchange exit catchments, heavy-duty >=240 kW compliance, and directional carriageway provenance across 10 districts."
        scope="701 km Statutory Corridor (644.3 km Geodetic Trace)"
        sourceLabel="MSRDC Interchanges, BEE EV Yatra, MoP Sept 2024"
        freshness="Nov 2026 Audit"
        sourceType="CALCULATED"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => loadCorridor(true)}
              disabled={refreshing}
              className="gov-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-gov-blue ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Refreshing...' : 'Recalculate'}</span>
            </button>
            <button
              onClick={handleExportCorridorCSV}
              className="gov-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <Download className="w-3.5 h-3.5 text-gov-green" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => {
                setMapCenter([76.242, 20.155]);
                setMapZoom(6.7);
              }}
              className="gov-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Reset Extent</span>
            </button>
          </div>
        }
      />

      {/* Geodetic & Unverified Carriageway Disclosure */}
      <div className="gov-card p-4 border-l-4 border-l-gov-saffron space-y-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-ink flex items-center gap-1.5">
            <Info className="w-4 h-4 text-gov-saffron shrink-0" />
            Geodetic Centerline &amp; Carriageway Access Disclosure
          </span>
          <ProvenanceBadge type="PRELIMINARY" customLabel="DIRECTIONAL ACCESS UNVERIFIED" />
        </div>
        <p className="text-ink-secondary leading-relaxed">
          Statutory corridor length is <strong className="text-ink">701.0 km</strong>; ellipsoidal chord alignment across 17 interchange coordinates measures <strong className="text-ink">{corridorData?.geodetic_wgs84_length_km ?? 644.3} km</strong>. Proximity within the 20 km buffer does <strong className="text-ink">not</strong> confirm dual-carriageway direct plaza access because BEE records omit highway direction flags.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Statutory / Geodetic Span"
          value="701.0"
          unit="km"
          subtitle={`WGS-84 Alignment: ${corridorData?.geodetic_wgs84_length_km ?? 644.3} km`}
          icon={Milestone}
          sourceType="OFFICIAL"
          sourceLabel="MSRDC"
        />
        <MetricCard
          title="In-Buffer Wayside Hubs"
          value={corridorData?.total_stations_in_buffer ?? 10}
          unit="stations"
          subtitle={`${corridorData?.direct_wayside_stations ?? 8} direct wayside / interchange`}
          icon={Zap}
          alertType="success"
          sourceType="OBSERVED"
          sourceLabel="BEE EV Yatra"
        />
        <MetricCard
          title="20 km Segment Compliance"
          value={`${compliance20km}%`}
          subtitle={`${policyEval?.provision_1_spacing_20km?.compliant_segments ?? 9} of 33 segments (${deficitSegmentsCount} deficits)`}
          icon={Layers}
          alertType="warning"
          sourceType="CALCULATED"
          sourceLabel="MoP Cl. 11(1)(b)"
        />
        <MetricCard
          title="Heavy-Duty 240 kW Hubs"
          value="0 / 7"
          unit="blocks"
          subtitle="0.0% Clause 11(1)(c) & 12(7) readiness"
          icon={AlertCircle}
          alertType="danger"
          sourceType="CALCULATED"
          sourceLabel="100 km Audit"
        />
      </div>

      {/* Corridor Sensitivity Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="gov-card p-4 space-y-2 border-t-2 border-t-gov-blue">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-gov-blue" />
              Expressway Transit Time
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-muted border border-line text-ink-secondary">
              120 km/h Ref
            </span>
          </div>
          <div className="text-2xl font-bold font-mono text-ink tabular-nums">
            {transitMetrics?.total_transit_time_hours ?? 5.37} <span className="text-xs font-normal text-ink-secondary">hrs</span>
          </div>
          <p className="text-xs text-ink-secondary">
            Uninterrupted non-charging transit estimate across continuous corridor trace.
          </p>
        </div>

        <div className="gov-card p-4 space-y-2 border-t-2 border-t-gov-danger">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gov-danger flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              Mainline On-Carriageway Void
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gov-danger/10 text-gov-danger font-bold">
              0 MAINLINE
            </span>
          </div>
          <div className="text-2xl font-bold font-mono text-gov-danger tabular-nums">
            {transitMetrics?.longest_unserved_stretch_km ?? 701.0} <span className="text-xs font-normal text-ink-secondary">km</span>
          </div>
          <p className="text-xs text-ink-secondary">
            Zero verified fast chargers reside directly inside median wayside bays without toll plaza exit detours.
          </p>
        </div>

        <div className="gov-card p-4 space-y-2 border-t-2 border-t-gov-green">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-gov-green" />
              Lateral Buffer Reach
            </span>
            <ProvenanceBadge type="CALCULATED" compact />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center pt-1">
            <div className="gov-card-muted p-2">
              <div className="text-[10px] text-ink-muted font-mono">5 km</div>
              <div className="text-lg font-bold font-mono text-gov-green tabular-nums">{bufferSens?.stations_within_5km ?? 9}</div>
            </div>
            <div className="gov-card-muted p-2">
              <div className="text-[10px] text-ink-muted font-mono">10 km</div>
              <div className="text-lg font-bold font-mono text-gov-green tabular-nums">{bufferSens?.stations_within_10km ?? 9}</div>
            </div>
            <div className="gov-card-muted p-2">
              <div className="text-[10px] text-ink-muted font-mono">20 km</div>
              <div className="text-lg font-bold font-mono text-gov-blue tabular-nums">{bufferSens?.stations_within_20km ?? 10}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Corridor Map & Segment Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 gov-card overflow-hidden flex flex-col min-w-0">
          <div className="px-4 py-3 border-b border-line bg-surface-muted flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Milestone className="w-4 h-4 text-gov-saffron" />
              <span className="text-sm font-semibold text-ink">Expressway Corridor &amp; 20 km Buffer Map</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={layerVisibility.buffer}
                  onChange={(e) => setLayerVisibility({ ...layerVisibility, buffer: e.target.checked })}
                  className="rounded border-line text-gov-blue"
                />
                <span>20 km Buffer</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={layerVisibility.stations}
                  onChange={(e) => setLayerVisibility({ ...layerVisibility, stations: e.target.checked })}
                  className="rounded border-line text-gov-green"
                />
                <span>Chargers</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={layerVisibility.interchanges}
                  onChange={(e) => setLayerVisibility({ ...layerVisibility, interchanges: e.target.checked })}
                  className="rounded border-line text-gov-blue"
                />
                <span>Interchanges</span>
              </label>
            </div>
          </div>

          <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[500px]">
            <MapLibreMap
              center={mapCenter}
              zoom={mapZoom}
              geojsonData={layerVisibility.buffer ? corridorData?.buffer_geojson : null}
              layerConfig={layerConfig}
              markers={markers}
              legendItems={CORRIDOR_LEGEND}
              className="w-full h-full rounded-none border-0"
            />
          </div>
        </div>

        <div className="gov-card p-5 flex flex-col justify-between space-y-4 min-w-0">
          {selectedSegment ? (
            <div className="space-y-3.5">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-gov-blue font-semibold font-mono">
                  20 km Segment Audit
                </span>
                <h3 className="text-lg font-bold font-mono text-ink mt-0.5">
                  Chainage {selectedSegment.chainage_range}
                </h3>
                <div className="text-xs text-ink-muted">
                  Segment #{selectedSegment.segment_index} of {corridorData?.segments_analysis?.length ?? 33}
                </div>
              </div>

              <div className="gov-card-muted p-3 space-y-1">
                <div className="text-[10px] font-mono uppercase text-ink-muted">MoP Spacing Verdict</div>
                <div
                  className={`text-xs font-bold ${
                    selectedSegment.mop_compliance === 'COMPLIANT' ? 'text-gov-green' : 'text-gov-danger'
                  }`}
                >
                  {selectedSegment.mop_compliance}
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-ink-secondary">Stations in Section:</span>
                  <span className="font-bold font-mono text-ink">{selectedSegment.stations_count}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-ink-secondary">Nearest Charger:</span>
                  <span className="font-bold font-mono text-gov-blue">
                    {selectedSegment.nearest_station_km !== null ? `${selectedSegment.nearest_station_km} km` : 'Outside Buffer'}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-line">
                  <span className="text-ink-secondary">240 kW Heavy-Duty:</span>
                  <span className={`font-bold font-mono ${isSegment240Compliant ? 'text-gov-green' : 'text-gov-danger'}`}>
                    {isSegment240Compliant ? 'COMPLIANT' : '0x 240 kW'}
                  </span>
                </div>
              </div>
            </div>
          ) : null}

          <div className="pt-3 border-t border-line">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-semibold uppercase font-mono text-ink-muted">
                17 Surveyed Interchanges
              </span>
              <span className="text-[10px] font-mono text-gov-blue">Click to fly</span>
            </div>
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 text-xs">
              {corridorData?.interchanges?.map((ic) => (
                <button
                  key={ic.chainage_km}
                  onClick={() => {
                    setSelectedInterchange(ic);
                    setMapCenter([ic.lon, ic.lat]);
                    setMapZoom(11.0);
                  }}
                  className={`w-full text-left p-2 rounded border transition-colors ${
                    selectedInterchange?.chainage_km === ic.chainage_km
                      ? 'bg-gov-blue/10 border-gov-blue'
                      : 'bg-surface-muted border-line hover:border-line-strong'
                  }`}
                >
                  <div className="font-semibold text-ink truncate">{ic.name}</div>
                  <div className="flex items-center justify-between text-[11px] text-ink-secondary mt-0.5">
                    <span>Km {ic.chainage_km} &bull; {ic.district}</span>
                    <span className={ic.substation_nearby ? 'text-gov-green font-medium' : 'text-ink-muted'}>
                      {ic.substation_nearby ? 'Substation Nearby' : 'Grid Survey Req.'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Segment Spacing Table */}
      <div className="gov-card overflow-hidden">
        <div className="p-4 border-b border-line bg-surface-muted flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-ink">20 km Segment Spacing &amp; Heavy-Duty Audit Table</h3>
            <p className="text-xs text-ink-secondary mt-0.5">
              Sequential audit spans from Shivmadka Nagpur (0 km) to Amane Terminus (644.3 km geodetic trace)
            </p>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-ink-muted" />
            <input
              type="text"
              placeholder="Search chainage..."
              value={searchChainage}
              onChange={(e) => setSearchChainage(e.target.value)}
              className="gov-input pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>

        {filteredSegments.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No matching chainage segments" description="Clear search query to inspect all 33 segments." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="gov-table-head font-mono text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-4">Seg #</th>
                  <th className="py-2.5 px-4">Chainage Span</th>
                  <th className="py-2.5 px-4">Stations</th>
                  <th className="py-2.5 px-4">Nearest Charger</th>
                  <th className="py-2.5 px-4">240 kW Readiness</th>
                  <th className="py-2.5 px-4">MoP Cl. 11(1)(b)</th>
                  <th className="py-2.5 px-4 text-right">Focus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredSegments.map((seg) => (
                  <tr
                    key={seg.segment_index}
                    onClick={() => setSelectedSegment(seg)}
                    className={`cursor-pointer transition-colors ${
                      selectedSegment?.segment_index === seg.segment_index
                        ? 'bg-gov-blue/8 dark:bg-gov-blue/20'
                        : 'hover:bg-surface-muted'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-bold font-mono text-ink">#{seg.segment_index}</td>
                    <td className="py-2.5 px-4 font-medium text-ink">{seg.chainage_range}</td>
                    <td className="py-2.5 px-4 font-bold font-mono text-gov-blue">{seg.stations_count}</td>
                    <td className="py-2.5 px-4 font-mono text-ink-secondary">
                      {seg.nearest_station_km !== null ? `${seg.nearest_station_km} km` : 'N/A'}
                    </td>
                    <td className="py-2.5 px-4">
                      {seg.heavy_duty_fast_charging_compliance?.startsWith('COMPLIANT') ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-gov-green/10 text-gov-green font-semibold">
                          &ge;240 kW
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-surface-elevated text-ink-muted">
                          0x 240 kW
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${
                          seg.mop_compliance === 'COMPLIANT'
                            ? 'bg-gov-green/10 text-gov-green border-gov-green/30'
                            : 'bg-gov-danger/10 text-gov-danger border-gov-danger/30'
                        }`}
                      >
                        {seg.mop_compliance}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <ChevronRight className="w-4 h-4 text-ink-muted inline-block" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default SamruddhiPage;
