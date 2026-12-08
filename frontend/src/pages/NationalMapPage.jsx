import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Map,
  Filter,
  Zap,
  Info,
  Car,
  Compass,
  ChevronRight,
  Milestone,
  Crosshair,
  Building2,
} from 'lucide-react';
import {
  getVerifiedStations,
  getDistrictAnalysis,
  getPolicyCompliance,
  getBoundaryGeoJSON,
} from '../services/api';
import MapLibreMap from '../components/common/MapLibreMap';
import PageHeader from '../components/common/PageHeader';
import MetricCard from '../components/common/MetricCard';
import ProvenanceBadge from '../components/common/ProvenanceBadge';
import { LoadingSkeleton, ErrorState } from '../components/common/StatusStates';
import { GOV_PALETTE } from '../theme/tokens';

// Reference State Comparative Hubs (VAHAN & BEE Compiled Benchmarks)
const NATIONAL_STATE_HUBS = [
  {
    station_id: 'STATE-MH',
    name: 'Maharashtra Focus Network (Primary)',
    operator: 'BEE EV Yatra Verified (36 Districts)',
    latitude: 19.7515,
    longitude: 75.7139,
    power_kw: 2630.0,
    points: 96,
    color: GOV_PALETTE.governmentBlue,
    status: 'OPERATIONAL',
    district: 'Maharashtra Focus Tier',
    state: 'Maharashtra',
    address: '886,752 Registered EVs • Primary Deep-Dive Scope',
    source_name: 'MoRTH VAHAN 4 & BEE EV Yatra',
  },
  {
    station_id: 'STATE-DL',
    name: 'Delhi NCT Urban Cluster Reference',
    operator: 'State EV Cell Benchmark',
    latitude: 28.6139,
    longitude: 77.209,
    power_kw: 3200.0,
    points: 64,
    color: GOV_PALETTE.indiaGreen,
    status: 'OPERATIONAL',
    district: 'New Delhi',
    state: 'Delhi',
    address: 'National Capital Urban Benchmark',
    source_name: 'National Reference Index',
  },
  {
    station_id: 'STATE-KA',
    name: 'Karnataka / Bengaluru Metro Reference',
    operator: 'BESCOM / CPO Reference',
    latitude: 12.9716,
    longitude: 77.5946,
    power_kw: 2800.0,
    points: 52,
    color: GOV_PALETTE.indiaGreen,
    status: 'OPERATIONAL',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    address: 'IT Corridor Reference Benchmark',
    source_name: 'National Reference Index',
  },
  {
    station_id: 'STATE-TN',
    name: 'Tamil Nadu / Chennai Cluster Reference',
    operator: 'TANGEDCO / CPO Reference',
    latitude: 13.0827,
    longitude: 80.2707,
    power_kw: 2100.0,
    points: 40,
    color: GOV_PALETTE.indiaGreen,
    status: 'OPERATIONAL',
    district: 'Chennai',
    state: 'Tamil Nadu',
    address: 'Automotive Corridor Reference',
    source_name: 'National Reference Index',
  },
  {
    station_id: 'STATE-GJ',
    name: 'Gujarat / Ahmedabad Cluster Reference',
    operator: 'GEDA / CPO Reference',
    latitude: 23.0225,
    longitude: 72.5714,
    power_kw: 1900.0,
    points: 36,
    color: GOV_PALETTE.indiaGreen,
    status: 'OPERATIONAL',
    district: 'Ahmedabad',
    state: 'Gujarat',
    address: 'Western Industrial Reference',
    source_name: 'National Reference Index',
  },
  {
    station_id: 'STATE-UP',
    name: 'Uttar Pradesh / Lucknow Reference',
    operator: 'UPNEDA / CPO Reference',
    latitude: 26.8467,
    longitude: 80.9462,
    power_kw: 1600.0,
    points: 32,
    color: GOV_PALETTE.indiaGreen,
    status: 'OPERATIONAL',
    district: 'Lucknow',
    state: 'Uttar Pradesh',
    address: 'High 3W Fleet Adoption Reference',
    source_name: 'National Reference Index',
  },
  {
    station_id: 'STATE-TS',
    name: 'Telangana / Hyderabad Reference',
    operator: 'TSREDCO / CPO Reference',
    latitude: 17.385,
    longitude: 78.4867,
    power_kw: 1800.0,
    points: 36,
    color: GOV_PALETTE.indiaGreen,
    status: 'OPERATIONAL',
    district: 'Hyderabad',
    state: 'Telangana',
    address: 'ORR Corridor Reference',
    source_name: 'National Reference Index',
  },
  {
    station_id: 'STATE-KL',
    name: 'Kerala / Kochi Cluster Reference',
    operator: 'ANERT / KSEB Reference',
    latitude: 9.9312,
    longitude: 76.2673,
    power_kw: 1400.0,
    points: 28,
    color: GOV_PALETTE.indiaGreen,
    status: 'OPERATIONAL',
    district: 'Ernakulam',
    state: 'Kerala',
    address: 'Coastal Corridor Reference',
    source_name: 'National Reference Index',
  },
];

const MAP_LEGEND = [
  { color: GOV_PALETTE.indiaGreen, label: 'BEE Verified Station' },
  { color: GOV_PALETTE.governmentBlue, label: 'Maharashtra Focus Boundary' },
  { color: GOV_PALETTE.indiaSaffron, label: 'State Reference Benchmark' },
];

export const NationalMapPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stations, setStations] = useState([]);
  const [boundaryGeoJSON, setBoundaryGeoJSON] = useState(null);
  const [districtData, setDistrictData] = useState(null);
  const [policyData, setPolicyData] = useState(null);
  const [selectedOperator, setSelectedOperator] = useState('ALL');
  const [selectedStation, setSelectedStation] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [showNationalHubs, setShowNationalHubs] = useState(true);
  const [mapCenter, setMapCenter] = useState([78.9629, 21.5]);
  const [mapZoom, setMapZoom] = useState(4.6);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [stRes, distRes, polRes, boundaryRes] = await Promise.allSettled([
        getVerifiedStations(),
        getDistrictAnalysis(),
        getPolicyCompliance(),
        getBoundaryGeoJSON('maharashtra_districts'),
      ]);

      if (stRes.status === 'rejected' && distRes.status === 'rejected') {
        throw new Error('Failed to load GIS stations and district layers.');
      }

      const feats = stRes.status === 'fulfilled' ? stRes.value?.features || [] : [];
      setStations(feats);
      if (feats.length > 0) setSelectedStation(feats[0].properties);

      if (distRes.status === 'fulfilled') setDistrictData(distRes.value);
      if (polRes.status === 'fulfilled') setPolicyData(polRes.value);
      if (boundaryRes.status === 'fulfilled') setBoundaryGeoJSON(boundaryRes.value);
    } catch (err) {
      setError(err.message || 'Unable to load National GIS map layers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredStations = useMemo(() => {
    return stations.filter((f) => {
      if (selectedOperator === 'ALL') return true;
      return f.properties?.operator?.toLowerCase() === selectedOperator.toLowerCase();
    });
  }, [stations, selectedOperator]);

  const markers = useMemo(() => {
    const list = [];
    for (const f of filteredStations) {
      if (f.geometry?.coordinates) {
        list.push({
          station_id: f.properties?.station_id,
          name: f.properties?.name || 'Public Charging Station',
          operator: f.properties?.operator || 'Unknown CPO',
          latitude: f.geometry.coordinates[1],
          longitude: f.geometry.coordinates[0],
          power_kw: f.properties?.total_power_kw,
          points: f.properties?.total_charging_points,
          address: f.properties?.address,
          district: f.properties?.district,
          status: f.properties?.status || 'OPERATIONAL',
          source_name: 'BEE EV Yatra',
          color: GOV_PALETTE.indiaGreen,
        });
      }
    }

    if (showNationalHubs) {
      for (const hub of NATIONAL_STATE_HUBS) {
        list.push({
          ...hub,
          color: GOV_PALETTE.indiaSaffron,
        });
      }
    }
    return list;
  }, [filteredStations, showNationalHubs]);

  const layerConfig = useMemo(
    () => ({
      fill: {
        'fill-color': GOV_PALETTE.governmentBlue,
        'fill-opacity': 0.24,
      },
      line: {
        'line-color': GOV_PALETTE.primaryNavy,
        'line-width': 1.2,
        'line-opacity': 0.85,
      },
    }),
    []
  );

  if (loading) {
    return <LoadingSkeleton cards={4} showMap message="Loading National & Maharashtra GIS map layers..." />;
  }

  if (error) {
    return <ErrorState title="National Map Unavailable" message={error} onRetry={fetchData} />;
  }

  const urbanPct =
    policyData?.urban_evaluation?.effective_service_radius_compliance_pct ?? 4.9;
  const highwayPct =
    policyData?.expressway_evaluation?.provision_1_spacing_20km?.compliance_percentage ?? 27.3;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        title="National & Regional EV Infrastructure Map"
        subtitle="Pan-India spatial context linking State EV clusters with high-resolution Maharashtra 36-district boundaries and verified BEE EV Yatra charging locations."
        scope="India Reference Context • Maharashtra Primary GIS"
        sourceLabel="BEE EV Yatra, MoRTH VAHAN 4, Survey of India"
        freshness="Oct 2024 Snapshot"
        sourceType="OBSERVED"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setMapCenter([78.9629, 21.5]);
                setMapZoom(4.6);
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                mapZoom <= 5
                  ? 'bg-gov-blue text-white border-gov-blue'
                  : 'gov-btn-secondary'
              }`}
            >
              All India View
            </button>
            <button
              onClick={() => {
                setMapCenter([75.7139, 19.7515]);
                setMapZoom(6.2);
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                mapZoom > 5
                  ? 'bg-gov-blue text-white border-gov-blue'
                  : 'gov-btn-secondary'
              }`}
            >
              Focus Maharashtra
            </button>
            <button
              onClick={() => navigate('/samruddhi-corridor')}
              className="gov-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1"
            >
              <Milestone className="w-3.5 h-3.5 text-gov-saffron" />
              <span>Samruddhi</span>
            </button>
            <button
              onClick={() => navigate('/pune-grid')}
              className="gov-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1"
            >
              <Crosshair className="w-3.5 h-3.5 text-gov-green" />
              <span>Pune Grid</span>
            </button>
          </div>
        }
      />

      {/* Operator Filter & KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Verified Stations Displayed"
          scope="Maharashtra BEE Layer"
          value={filteredStations.length}
          unit="sites"
          icon={Zap}
          alertType="success"
          sourceType="OBSERVED"
          sourceLabel="BEE EV Yatra"
          subtitle={`Operator filter: ${selectedOperator === 'ALL' ? 'All CPOs' : selectedOperator}`}
        />
        <MetricCard
          title="Focus State Fleet"
          scope="Maharashtra (36 Districts)"
          value={(districtData?.total_ev_registered ?? 886752).toLocaleString()}
          unit="EVs"
          icon={Car}
          sourceType="OBSERVED"
          sourceLabel="MoRTH VAHAN 4"
          subtitle="High concentration in Pune, Thane & Mumbai."
        />
        <MetricCard
          title="Average Gap Index"
          scope="Multi-Criteria Score"
          value={districtData?.average_charging_gap_index ?? '98.2'}
          unit="/ 100"
          icon={Compass}
          alertType="danger"
          sourceType="MODELLED"
          sourceLabel="CGI Model"
          subtitle="24 districts record zero public chargers."
        />
        <MetricCard
          title="National Benchmark Norms"
          scope="Policy Framework"
          value="MoP 2024"
          icon={Info}
          alertType="warning"
          sourceType="OFFICIAL"
          sourceLabel="17 Sept 2024"
          subtitle={`Pune <1 km: ${urbanPct}% • Samruddhi 20 km: ${highwayPct}%`}
        />
      </div>

      {/* Interactive Map + Right Inspector Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Column */}
        <div className="lg:col-span-2 gov-card overflow-hidden flex flex-col min-w-0">
          <div className="px-4 py-3 border-b border-line bg-surface-muted flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Map className="w-4 h-4 text-gov-blue" />
              <span className="text-sm font-semibold text-ink">National &amp; Maharashtra GIS Viewport</span>
              <ProvenanceBadge type="OBSERVED" compact />
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-ink-muted" />
                <select
                  value={selectedOperator}
                  onChange={(e) => setSelectedOperator(e.target.value)}
                  aria-label="Filter stations by operator"
                  className="gov-input px-2 py-1 text-xs"
                >
                  <option value="ALL">All Operators ({stations.length})</option>
                  <option value="Tata Power">Tata Power</option>
                  <option value="Jio-bp">Jio-bp pulse</option>
                  <option value="Statiq">Statiq</option>
                  <option value="ChargeZone">ChargeZone</option>
                  <option value="Ather Energy">Ather Energy</option>
                  <option value="BPCL">BPCL</option>
                  <option value="HPCL">HPCL</option>
                </select>
              </div>

              <label className="flex items-center gap-1.5 cursor-pointer text-ink-secondary select-none">
                <input
                  type="checkbox"
                  checked={showNationalHubs}
                  onChange={(e) => setShowNationalHubs(e.target.checked)}
                  className="rounded border-line text-gov-blue focus:ring-0"
                />
                <span>State Benchmarks</span>
              </label>

              <span className="font-mono text-[11px] text-ink-muted">
                {markers.length} Nodes
              </span>
            </div>
          </div>

          <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[520px]">
            <MapLibreMap
              center={mapCenter}
              zoom={mapZoom}
              geojsonData={boundaryGeoJSON}
              layerConfig={layerConfig}
              markers={markers}
              legendItems={MAP_LEGEND}
              className="w-full h-full rounded-none border-0"
              onSelectMarker={(props) => {
                if (props?.name) {
                  const found = stations.find(
                    (s) => s.properties?.station_id === props.id || s.properties?.name === props.name
                  );
                  if (found) setSelectedStation(found.properties);
                }
              }}
              onSelectFeature={(props) => {
                const distName = props?.district || props?.dt_nm;
                if (distName && districtData?.districts) {
                  const norm = distName.toLowerCase();
                  const match = districtData.districts.find(
                    (d) =>
                      d.district.toLowerCase() === norm ||
                      (norm.includes('mumbai') && d.district.toLowerCase().includes('mumbai'))
                  );
                  if (match) setSelectedDistrict(match);
                }
              }}
            />
          </div>
        </div>

        {/* Inspector Sidebar */}
        <div className="space-y-4 min-w-0">
          <div className="gov-card p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-line pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-ink font-mono flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-gov-green" />
                Verified Station Directory
              </span>
              <span className="text-[11px] font-mono text-ink-muted">
                {filteredStations.length} Listed
              </span>
            </div>

            <div className="space-y-1.5 max-h-[210px] overflow-y-auto pr-1">
              {filteredStations.map((f) => (
                <button
                  key={f.properties.station_id}
                  onClick={() => {
                    setSelectedStation(f.properties);
                    setSelectedDistrict(null);
                    if (f.geometry?.coordinates) {
                      setMapCenter([f.geometry.coordinates[0], f.geometry.coordinates[1]]);
                      setMapZoom(11);
                    }
                  }}
                  className={`w-full text-left p-2.5 rounded border transition-colors ${
                    selectedStation?.station_id === f.properties.station_id
                      ? 'bg-gov-blue/10 border-gov-blue dark:bg-gov-blue/25'
                      : 'bg-surface-muted border-line hover:border-line-strong'
                  }`}
                >
                  <div className="text-xs font-semibold text-ink truncate">{f.properties.name}</div>
                  <div className="flex items-center justify-between text-[11px] text-ink-secondary mt-0.5">
                    <span className="truncate">{f.properties.operator}</span>
                    <span className="font-mono font-semibold text-gov-blue dark:text-[#7EC2EB] shrink-0">
                      {f.properties.total_power_kw} kW
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {selectedStation && (
              <div className="gov-card-muted p-3 text-xs space-y-2">
                <div className="font-bold text-ink leading-snug">{selectedStation.name}</div>
                <div className="text-ink-secondary">{selectedStation.address || 'Public Charging Facility'}</div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-line text-[11px]">
                  <div>
                    <span className="text-ink-muted">Operator:</span>{' '}
                    <strong className="text-ink">{selectedStation.operator}</strong>
                  </div>
                  <div>
                    <span className="text-ink-muted">Capacity:</span>{' '}
                    <strong className="text-gov-blue font-mono">{selectedStation.total_power_kw} kW</strong>
                  </div>
                  <div>
                    <span className="text-ink-muted">Points:</span>{' '}
                    <strong className="text-ink font-mono">{selectedStation.total_charging_points}</strong>
                  </div>
                  <div>
                    <span className="text-ink-muted">Status:</span>{' '}
                    <strong className="text-gov-green font-mono">{selectedStation.status}</strong>
                  </div>
                </div>
              </div>
            )}

            {selectedDistrict && (
              <div className="gov-card p-3.5 border-l-4 border-l-gov-blue text-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-ink flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-gov-blue" />
                    <span>{selectedDistrict.district} District</span>
                  </div>
                  <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-gov-danger/15 text-gov-danger">
                    CGI {selectedDistrict.cgi_score}
                  </span>
                </div>
                <div className="text-ink-secondary text-[11px]">
                  Registered EVs: <strong className="text-ink font-mono">{selectedDistrict.total_ev?.toLocaleString()}</strong>{' '}
                  &bull; Points: <strong className="text-ink font-mono">{selectedDistrict.verified_charging_points ?? 0}</strong>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() =>
                      navigate(`/districts/${encodeURIComponent(selectedDistrict.district.toLowerCase().replace(/\s+/g, '-'))}`)
                    }
                    className="gov-btn-primary py-1.5 px-2.5 text-[11px] flex items-center justify-center gap-1"
                  >
                    <span>District Detail</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => navigate('/maharashtra')}
                    className="gov-btn-secondary py-1.5 px-2.5 text-[11px]"
                  >
                    All 36 Districts
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* MoP Summary Card */}
          <div className="gov-card p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-ink font-mono">
                MoP Sept 2024 Guidelines
              </span>
              <ProvenanceBadge type="OFFICIAL" compact />
            </div>
            <div className="space-y-1.5 text-xs text-ink-secondary">
              <div className="gov-card-muted p-2.5">
                <strong className="text-ink">Clause 11(1)(a) Urban:</strong> &ge;1 station per 1 km &times; 1 km grid by FY 2029–30.
              </div>
              <div className="gov-card-muted p-2.5">
                <strong className="text-ink">Clause 11(1)(b) Highway:</strong> &ge;1 charging station every 20 km on both sides.
              </div>
              <div className="gov-card-muted p-2.5">
                <strong className="text-ink">Clause 11(1)(c) &amp; 12(7) HDV:</strong> &ge;2 chargers of &ge;240 kW every 100 km.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NationalMapPage;
