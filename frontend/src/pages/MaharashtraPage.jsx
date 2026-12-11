import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  Download,
  AlertTriangle,
  Zap,
  Car,
  MapPin,
  Search,
  ChevronRight,
  Info,
  ArrowRight,
  RefreshCw,
  Sliders,
  Layers,
} from 'lucide-react';
import {
  getDistrictAnalysis,
  getBoundaryGeoJSON,
  getVerifiedStations,
  getAccessibilityBuffers,
} from '../services/api';
import MapLibreMap from '../components/common/MapLibreMap';
import PageHeader from '../components/common/PageHeader';
import MetricCard from '../components/common/MetricCard';
import ProvenanceBadge from '../components/common/ProvenanceBadge';
import { LoadingSkeleton, ErrorState, EmptyState } from '../components/common/StatusStates';
import { GOV_PALETTE } from '../theme/tokens';

const CGI_LEGEND = [
  { color: GOV_PALETTE.danger, label: 'Critical CGI Void (>90)' },
  { color: GOV_PALETTE.warning, label: 'High Deficit (70–90)' },
  { color: GOV_PALETTE.governmentBlue, label: 'Moderate Deficit (40–70)' },
  { color: GOV_PALETTE.indiaGreen, label: 'Operational BEE Site / Low Gap' },
];

export const MaharashtraPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [districtData, setDistrictData] = useState(null);
  const [boundaryGeoJSON, setBoundaryGeoJSON] = useState(null);
  const [stations, setStations] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [buffersData, setBuffersData] = useState(null);
  const [showWeightTuner, setShowWeightTuner] = useState(false);
  const [cgiWeights, setCgiWeights] = useState({ evRatio: 35, spatial: 25, perCapita: 20, policy: 20 });
  const [rescoring, setRescoring] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [analysisResult, boundaryResult, stationsResult, buffersResult] = await Promise.allSettled([
        getDistrictAnalysis(),
        getBoundaryGeoJSON('maharashtra_districts'),
        getVerifiedStations(),
        getAccessibilityBuffers(),
      ]);

      if (analysisResult.status === 'rejected') {
        throw new Error(analysisResult.reason?.message || 'Failed to load district CGI analysis.');
      }

      const analysisRes = analysisResult.value;
      setDistrictData(analysisRes);
      if (analysisRes?.districts?.length > 0) {
        const pune = analysisRes.districts.find((d) => d.district === 'Pune') || analysisRes.districts[0];
        setSelectedDistrict(pune);
      }

      if (boundaryResult.status === 'fulfilled') setBoundaryGeoJSON(boundaryResult.value);
      if (stationsResult.status === 'fulfilled') setStations(stationsResult.value?.features || []);
      if (buffersResult.status === 'fulfilled') setBuffersData(buffersResult.value);
    } catch (err) {
      setError(err.message || 'Unable to load Maharashtra GIS datasets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRecomputeWeights = async (newWeights) => {
    try {
      setRescoring(true);
      const total = newWeights.evRatio + newWeights.spatial + newWeights.perCapita + newWeights.policy || 100;
      const params = {
        w_ev_ratio: newWeights.evRatio / total,
        w_spatial: newWeights.spatial / total,
        w_per_capita: newWeights.perCapita / total,
        w_policy: newWeights.policy / total,
      };
      const res = await getDistrictAnalysis(params);
      setDistrictData(res);
      if (selectedDistrict) {
        const updatedSel = res.districts.find((d) => d.district === selectedDistrict.district);
        if (updatedSel) setSelectedDistrict(updatedSel);
      }
    } catch (err) {
      console.error('Failed recomputing district CGI weights:', err);
    } finally {
      setRescoring(false);
    }
  };

  const districtsList = Array.isArray(districtData?.districts) ? districtData.districts : [];

  const filteredDistricts = useMemo(() => {
    return districtsList.filter((d) => {
      if (!d || !d.district) return false;
      const matchesSearch = d.district.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
      if (filterCategory === 'ALL') return true;
      if (filterCategory === 'CRITICAL') return d.cgi_score > 80;
      if (filterCategory === 'HIGH') return d.cgi_score > 60 && d.cgi_score <= 80;
      if (filterCategory === 'MODERATE') return d.cgi_score > 30 && d.cgi_score <= 60;
      if (filterCategory === 'LOW') return d.cgi_score <= 30;
      return true;
    });
  }, [districtsList, searchQuery, filterCategory]);

  // Enrich GeoJSON polygons with computed CGI score for true choropleth cartography
  const choroplethGeoJSON = useMemo(() => {
    if (!boundaryGeoJSON?.features) return null;
    if (!districtsList.length) return boundaryGeoJSON;

    const matchDistrictScore = (polyName = '') => {
      const norm = polyName.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!norm) return 98;
      if (norm === 'mumbai' || norm === 'mumbaicity') {
        const sub = districtsList.find((d) => d.district.toLowerCase().includes('mumbai suburban'));
        const city = districtsList.find((d) => d.district.toLowerCase() === 'mumbai city');
        if (sub && city) return Math.round(((sub.cgi_score + city.cgi_score) / 2) * 10) / 10;
      }
      const match = districtsList.find((d) => {
        const dn = d.district.toLowerCase().replace(/[^a-z0-9]/g, '');
        return (
          dn === norm ||
          (norm.includes('aurangabad') && dn.includes('sambhajinagar')) ||
          (norm.includes('osmanabad') && dn.includes('dharashiv')) ||
          (norm.includes('ahmednagar') && dn.includes('ahmednagar')) ||
          (norm.includes('ahmadnagar') && dn.includes('ahmednagar')) ||
          (norm.includes('buldana') && dn.includes('buldhana')) ||
          (norm.includes('gondiya') && dn.includes('gondia'))
        );
      });
      return match ? match.cgi_score : 98;
    };

    return {
      ...boundaryGeoJSON,
      features: boundaryGeoJSON.features.map((f) => {
        const name = f.properties?.district || f.properties?.dt_nm || f.properties?.NAME_2 || '';
        return {
          ...f,
          properties: {
            ...f.properties,
            cgi_score: matchDistrictScore(name),
          },
        };
      }),
    };
  }, [boundaryGeoJSON, districtsList]);

  const stationMarkers = useMemo(() => {
    return stations.map((f) => ({
      station_id: f.properties?.station_id,
      name: f.properties?.name || 'Public Station',
      operator: f.properties?.operator || 'Unknown CPO',
      latitude: f.geometry?.coordinates?.[1],
      longitude: f.geometry?.coordinates?.[0],
      power_kw: f.properties?.total_power_kw,
      points: f.properties?.total_charging_points,
      district: f.properties?.district,
      address: f.properties?.address,
      color: f.properties?.is_synthetic ? GOV_PALETTE.warning : GOV_PALETTE.indiaGreen,
    }));
  }, [stations]);

  const layerConfig = useMemo(
    () => ({
      fill: {
        'fill-color': [
          'step',
          ['coalesce', ['get', 'cgi_score'], 100],
          GOV_PALETTE.indiaGreen,
          40,
          GOV_PALETTE.governmentBlue,
          70,
          GOV_PALETTE.warning,
          90,
          GOV_PALETTE.danger,
        ],
        'fill-opacity': 0.36,
      },
      line: {
        'line-color': GOV_PALETTE.primaryNavy,
        'line-width': 1.2,
        'line-opacity': 0.85,
      },
    }),
    []
  );

  const handleExportCSV = () => {
    if (!districtsList.length) return;
    const headers = [
      'District',
      'Total EVs',
      'EV 2W',
      'EV 3W',
      'EV 4W',
      'EV Bus',
      'Verified Stations',
      'Charging Points',
      'EV to Charger Ratio',
      'CGI Score',
      'CGI Category',
    ];
    const rows = districtsList.map((d) => [
      `"${d.district}"`,
      d.total_ev || 0,
      d.ev_2w || 0,
      d.ev_3w || 0,
      d.ev_4w || 0,
      d.ev_bus || 0,
      d.verified_stations || 0,
      d.verified_charging_points || 0,
      d.ev_to_charger_ratio || 'N/A',
      d.cgi_score || 0,
      `"${d.cgi_category || 'N/A'}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'ChargeAtlas_Maharashtra_District_CGI.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return <LoadingSkeleton cards={4} showMap showPreStrip message="Loading Maharashtra 36-district spatial intelligence..." />;
  }

  if (error) {
    return <ErrorState title="GIS Dataset Error" message={error} onRetry={fetchData} />;
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="Maharashtra District Charging Gap Analysis"
        subtitle="Spatially joined VAHAN EV registrations, BEE EV Yatra charging supply, multi-level accessibility buffers, and tunable Multi-Criteria Charging Gap Index (CGI) across 36 administrative districts."
        scope="36 Tabular Districts • 35 Boundary Polygons (EPSG:4326)"
        sourceLabel="MoRTH VAHAN 4, BEE EV Yatra, Census 2011"
        freshness="Oct 2024 Snapshot"
        sourceType="CALCULATED"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowWeightTuner((v) => !v)}
              className={`px-3.5 py-2 rounded text-xs font-medium inline-flex items-center gap-1.5 border transition-colors ${
                showWeightTuner ? 'bg-gov-blue text-white border-gov-blue' : 'gov-btn-secondary'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{showWeightTuner ? 'Close Weight Tuner' : 'Tune CGI Weights'}</span>
            </button>
            <button
              onClick={handleExportCSV}
              className="gov-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <Download className="w-3.5 h-3.5 text-gov-green" />
              <span>Export CSV</span>
            </button>
          </div>
        }
      />

      {/* Interactive CGI Sensitivity Tuner */}
      {showWeightTuner && (
        <div className="gov-card p-5 border-t-2 border-t-gov-blue space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line pb-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <Sliders className="w-4 h-4 text-gov-blue" />
                <h3 className="text-sm font-bold text-ink">Interactive CGI Criteria Sensitivity Tuner</h3>
                <ProvenanceBadge type="SCENARIO" compact />
              </div>
              <p className="text-xs text-ink-secondary mt-0.5">
                Weights are automatically normalized to 100% and re-score districts across all 4 normalized deficit criteria.
              </p>
            </div>
            <button
              onClick={() => {
                const def = { evRatio: 35, spatial: 25, perCapita: 20, policy: 20 };
                setCgiWeights(def);
                handleRecomputeWeights(def);
              }}
              className="gov-btn-secondary px-3 py-1.5 text-xs font-mono self-start sm:self-auto"
            >
              Reset Baseline (35/25/20/20)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {[
              { key: 'evRatio', label: 'EV-to-Charger Ratio', val: cgiWeights.evRatio, hint: 'Congestion & wait pressure' },
              { key: 'spatial', label: 'Spatial Density Gap', val: cgiWeights.spatial, hint: 'Target: 10 chargers / 1,000 km²' },
              { key: 'perCapita', label: 'Per-Capita Access Deficit', val: cgiWeights.perCapita, hint: 'Target: 5 chargers / 100k pop.' },
              { key: 'policy', label: 'MoP Sept 2024 Shortfall', val: cgiWeights.policy, hint: 'Urban 1 km x 1 km norm gap' },
            ].map((item) => (
              <div key={item.key} className="gov-card-muted p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-ink">{item.label}</span>
                  <span className="font-mono font-bold text-gov-blue">{item.val}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={item.val}
                  onChange={(e) => {
                    const nw = { ...cgiWeights, [item.key]: parseInt(e.target.value, 10) || 0 };
                    setCgiWeights(nw);
                    handleRecomputeWeights(nw);
                  }}
                  className="w-full accent-gov-blue cursor-pointer"
                />
                <p className="text-[10px] text-ink-muted">{item.hint}</p>
              </div>
            ))}
          </div>

          {rescoring && (
            <div className="text-[11px] font-mono text-gov-blue flex items-center gap-1.5">
              <RefreshCw className="w-3 h-3 animate-spin" />
              <span>Re-scoring all 36 districts...</span>
            </div>
          )}
        </div>
      )}

      {/* Multi-Level Accessibility Buffers */}
      {buffersData?.coverage_tiers?.length > 0 && (
        <div className="gov-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-gov-blue" />
              <h4 className="text-xs font-bold text-ink uppercase tracking-wider font-mono">
                Statewide Multi-Level Spatial Accessibility Buffers (UTM Zone 43N Clip)
              </h4>
              <ProvenanceBadge type="CALCULATED" compact />
            </div>
            <span className="text-[11px] font-mono text-ink-muted">
              Across {buffersData.active_stations_evaluated || 25} active stations
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
            {buffersData.coverage_tiers.map((t) => (
              <div key={t.radius_km} className="gov-card-muted p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink">{t.radius_label}</span>
                  <span className="font-mono font-bold text-gov-blue tabular-nums">{t.coverage_pct}%</span>
                </div>
                <div className="w-full bg-surface-elevated h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gov-blue h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(4, t.coverage_pct))}%` }}
                  />
                </div>
                <p className="text-[10px] text-ink-secondary font-mono">{t.covered_area_sqkm} km²</p>
                <p className="text-[10px] text-ink-muted leading-tight">{t.planning_classification}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Boundary Reconciliation Note */}
      <div className="gov-card p-3.5 border-l-4 border-l-gov-blue text-xs text-ink-secondary flex items-start gap-2.5">
        <Info className="w-4 h-4 text-gov-blue shrink-0 mt-0.5" />
        <div>
          <strong className="text-ink">Geographic Granularity Disclosure (35 Polygons vs 36 Districts):</strong>{' '}
          The underlying administrative polygon GeoJSON contains 35 features (Census 2011 pre-Palghar bifurcation / unified Mumbai geometry). District metrics aggregate all 36 VAHAN &amp; Census districts, while point-in-polygon joins attribute Mumbai City / Suburban stations using a 19.00&deg;N coordinate threshold.
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="State Cumulative EVs"
          scope="36 Districts"
          value={(districtData?.total_ev_registered ?? 886752).toLocaleString()}
          unit="EVs"
          icon={Car}
          sourceType="OBSERVED"
          sourceLabel="VAHAN 4"
        />
        <MetricCard
          title="Verified Charging Points"
          scope="Public Dispensers"
          value={districtData?.total_verified_charging_points ?? 96}
          unit="points"
          icon={Zap}
          alertType="success"
          sourceType="OBSERVED"
          sourceLabel="BEE EV Yatra"
        />
        <MetricCard
          title="State EV-to-Charger Ratio"
          scope="Planning Norm: ~28:1"
          value={districtData?.state_ev_to_charger_ratio ? `${Math.round(districtData.state_ev_to_charger_ratio).toLocaleString()}:1` : '9,237:1'}
          icon={AlertTriangle}
          alertType="danger"
          sourceType="CALCULATED"
          sourceLabel="Aggregate"
        />
        <MetricCard
          title="Average State CGI Score"
          scope="Priority Index (0–100)"
          value={districtData?.average_charging_gap_index ?? 98.2}
          unit="/ 100"
          icon={Compass}
          alertType="danger"
          sourceType="MODELLED"
          sourceLabel="Weighted MCDA"
        />
      </div>

      {/* Map + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 gov-card overflow-hidden flex flex-col min-w-0">
          <div className="px-4 py-3 border-b border-line bg-surface-muted flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gov-blue" />
              <span className="text-sm font-semibold text-ink">District CGI Choropleth &amp; Station Map</span>
            </div>
            <span className="text-[11px] font-mono text-ink-muted">
              Click any polygon or station to inspect
            </span>
          </div>
          <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[480px]">
            {choroplethGeoJSON ? (
              <MapLibreMap
                center={[75.7139, 19.7515]}
                zoom={6.1}
                geojsonData={choroplethGeoJSON}
                layerConfig={layerConfig}
                markers={stationMarkers}
                legendItems={CGI_LEGEND}
                className="w-full h-full rounded-none border-0"
                onSelectFeature={(props) => {
                  const distName = props?.district || props?.dt_nm || props?.NAME_2;
                  if (!distName) return;
                  const norm = distName.toLowerCase().replace(/[^a-z0-9]/g, '');
                  const match = districtsList.find((d) => {
                    const dNorm = d.district.toLowerCase().replace(/[^a-z0-9]/g, '');
                    return (
                      dNorm === norm ||
                      (norm.includes('aurangabad') && dNorm.includes('sambhajinagar')) ||
                      (norm.includes('osmanabad') && dNorm.includes('dharashiv')) ||
                      (norm.includes('mumbai') && dNorm.includes('mumbai'))
                    );
                  });
                  if (match) setSelectedDistrict(match);
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-ink-secondary text-xs font-mono bg-gov-map">
                Boundary geometry unavailable
              </div>
            )}
          </div>
        </div>

        {/* Right District Inspector */}
        <div className="gov-card p-5 flex flex-col justify-between min-w-0">
          {selectedDistrict ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-ink-muted font-semibold font-mono">
                    Selected District
                  </span>
                  <h3 className="text-xl font-bold text-ink mt-0.5">{selectedDistrict.district}</h3>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] text-ink-muted font-mono uppercase">CGI Score</div>
                  <div
                    className={`text-2xl font-bold font-mono tabular-nums ${
                      selectedDistrict.cgi_score > 80
                        ? 'text-gov-danger'
                        : selectedDistrict.cgi_score > 60
                        ? 'text-[#A57016] dark:text-gov-saffron'
                        : 'text-gov-green'
                    }`}
                  >
                    {selectedDistrict.cgi_score}
                  </div>
                </div>
              </div>

              <div className="gov-card-muted p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono uppercase text-ink-muted">Classification</span>
                  <ProvenanceBadge type="MODELLED" compact />
                </div>
                <div className="text-xs font-medium text-ink leading-snug">{selectedDistrict.cgi_category}</div>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-semibold text-ink-muted uppercase tracking-wider font-mono">
                  VAHAN 4 Vehicle Segments
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="gov-card-muted p-2 flex justify-between">
                    <span className="text-ink-secondary">2W:</span>
                    <span className="font-bold text-ink font-mono tabular-nums">{selectedDistrict.ev_2w?.toLocaleString() ?? 0}</span>
                  </div>
                  <div className="gov-card-muted p-2 flex justify-between">
                    <span className="text-ink-secondary">3W:</span>
                    <span className="font-bold text-ink font-mono tabular-nums">{selectedDistrict.ev_3w?.toLocaleString() ?? 0}</span>
                  </div>
                  <div className="gov-card-muted p-2 flex justify-between">
                    <span className="text-ink-secondary">4W:</span>
                    <span className="font-bold text-ink font-mono tabular-nums">{selectedDistrict.ev_4w?.toLocaleString() ?? 0}</span>
                  </div>
                  <div className="gov-card-muted p-2 flex justify-between">
                    <span className="text-ink-secondary">Bus:</span>
                    <span className="font-bold text-ink font-mono tabular-nums">{selectedDistrict.ev_bus?.toLocaleString() ?? 0}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-line text-xs">
                <div className="flex justify-between py-0.5">
                  <span className="text-ink-secondary">Verified Stations / Points:</span>
                  <span className="font-bold text-gov-blue font-mono tabular-nums">
                    {selectedDistrict.verified_stations ?? 0} hubs / {selectedDistrict.verified_charging_points ?? 0} pts
                  </span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-ink-secondary">Total Rated Power:</span>
                  <span className="font-bold text-ink font-mono tabular-nums">{selectedDistrict.total_power_kw ?? 0} kW</span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-ink-secondary">EV to Charger Ratio:</span>
                  <span className="font-bold text-gov-danger font-mono tabular-nums">
                    {selectedDistrict.ev_to_charger_ratio ? `${selectedDistrict.ev_to_charger_ratio}:1` : 'No Public Chargers'}
                  </span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-ink-secondary">Est. 2024 Population:</span>
                  <span className="text-ink font-mono tabular-nums">
                    {selectedDistrict.projected_2024_pop?.toLocaleString() ?? 'N/A'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => navigate(`/districts/${selectedDistrict.district.toLowerCase().replace(/\s+/g, '-')}`)}
                className="gov-btn-primary w-full py-2 px-3 text-xs flex items-center justify-center gap-1.5"
              >
                <span>Open {selectedDistrict.district} Deep Dive</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <EmptyState title="Select a district" description="Click any polygon on the map or row in the table below." />
          )}

          <div className="pt-3 mt-4 border-t border-line text-[10px] font-mono text-ink-muted flex items-center justify-between">
            <span>CGI: Planning Priority Index</span>
            <span>Non-Statutory</span>
          </div>
        </div>
      </div>

      {/* Comparative Audit Table */}
      <div className="gov-card overflow-hidden">
        <div className="p-4 border-b border-line flex flex-col md:flex-row md:items-center justify-between gap-3 bg-surface-muted">
          <div>
            <h3 className="text-sm font-bold text-ink">36-District Comparative CGI &amp; Infrastructure Audit</h3>
            <p className="text-xs text-ink-secondary mt-0.5">
              Select a row to focus the inspector panel, or open its detailed page
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-ink-muted" />
              <input
                type="text"
                placeholder="Filter districts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="gov-input pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              aria-label="Filter districts by gap severity"
              className="gov-input px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">All Gap Tiers ({districtsList.length})</option>
              <option value="CRITICAL">Critical (&gt;80)</option>
              <option value="HIGH">High (61–80)</option>
              <option value="MODERATE">Moderate (31–60)</option>
              <option value="LOW">Low (&le;30)</option>
            </select>
          </div>
        </div>

        {filteredDistricts.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No districts match filter"
              description="Clear the text query or change the CGI tier dropdown."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="gov-table-head font-mono text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-4">District</th>
                  <th className="py-2.5 px-4">Total EVs</th>
                  <th className="py-2.5 px-4">Stations</th>
                  <th className="py-2.5 px-4">Points</th>
                  <th className="py-2.5 px-4">EV / Charger</th>
                  <th className="py-2.5 px-4">CGI Score</th>
                  <th className="py-2.5 px-4">Classification</th>
                  <th className="py-2.5 px-4 text-right">Deep Dive</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredDistricts.map((d) => (
                  <tr
                    key={d.district}
                    onClick={() => setSelectedDistrict(d)}
                    className={`cursor-pointer transition-colors ${
                      selectedDistrict?.district === d.district
                        ? 'bg-gov-blue/8 dark:bg-gov-blue/20'
                        : 'hover:bg-surface-muted'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-semibold text-ink whitespace-nowrap">
                      <span>{d.district}</span>
                      {d.district === 'Pune' && (
                        <span className="ml-2 px-1.5 py-0.5 rounded text-[9px] font-mono bg-gov-blue/10 text-gov-blue border border-gov-blue/25">
                          Case Study
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-ink">{d.total_ev?.toLocaleString() ?? 0}</td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-gov-blue font-semibold">{d.verified_stations ?? 0}</td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-gov-blue font-semibold">{d.verified_charging_points ?? 0}</td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-gov-danger font-medium whitespace-nowrap">
                      {d.ev_to_charger_ratio ? `${d.ev_to_charger_ratio}:1` : 'Zero Chargers'}
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded font-bold font-mono tabular-nums border ${
                          d.cgi_score > 80
                            ? 'bg-gov-danger/10 text-gov-danger border-gov-danger/30'
                            : d.cgi_score > 60
                            ? 'bg-gov-warning/15 text-[#A57016] border-gov-warning/30'
                            : 'bg-gov-green/10 text-gov-green border-gov-green/30'
                        }`}
                      >
                        {d.cgi_score}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-ink-secondary text-[11px] max-w-xs truncate">{d.cgi_category}</td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/districts/${d.district.toLowerCase().replace(/\s+/g, '-')}`);
                        }}
                        className="gov-btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                      >
                        <span>Explore</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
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

export default MaharashtraPage;
