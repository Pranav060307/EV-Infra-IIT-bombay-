import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Car,
  Zap,
  AlertTriangle,
  ShieldCheck,
  Compass,
  Info,
  Search,
  Share2,
  Building2,
  AlertCircle,
} from 'lucide-react';
import { getDistrictAnalysis, getBoundaryGeoJSON, getVerifiedStations } from '../services/api';
import MapLibreMap from '../components/common/MapLibreMap';
import PageHeader from '../components/common/PageHeader';
import MetricCard from '../components/common/MetricCard';
import ProvenanceBadge from '../components/common/ProvenanceBadge';
import { LoadingSkeleton, ErrorState, EmptyState } from '../components/common/StatusStates';
import { GOV_PALETTE } from '../theme/tokens';

const normalizeName = (str = '') => str.toLowerCase().replace(/[^a-z0-9]/g, '');

const computeBounds = (geometry) => {
  if (!geometry) return null;
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;

  const traverse = (coords) => {
    if (typeof coords[0] === 'number') {
      const [lng, lat] = coords;
      if (lng < minLng) minLng = lng;
      if (lat < minLat) minLat = lat;
      if (lng > maxLng) maxLng = lng;
      if (lat > maxLat) maxLat = lat;
    } else {
      coords.forEach(traverse);
    }
  };

  traverse(geometry.coordinates);
  if (minLng === Infinity) return null;
  return [minLng, minLat, maxLng, maxLat];
};

const DISTRICT_LEGEND = [
  { color: GOV_PALETTE.indiaGreen, label: 'BEE Verified Charging Station' },
  { color: GOV_PALETTE.governmentBlue, label: 'District Polygon Envelope' },
];

export const DistrictDetailPage = () => {
  const { districtName } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [allDistricts, setAllDistricts] = useState([]);
  const [districtSummary, setDistrictSummary] = useState(null);
  const [districtBoundary, setDistrictBoundary] = useState(null);
  const [stations, setStations] = useState([]);
  const [searchDistrict, setSearchDistrict] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const fetchDistrictData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [analysisResult, boundaryResult] = await Promise.allSettled([
        getDistrictAnalysis(),
        getBoundaryGeoJSON('maharashtra_districts'),
      ]);

      if (analysisResult.status === 'rejected') {
        throw new Error(analysisResult.reason?.message || 'Failed to load district metrics.');
      }

      const dList = Array.isArray(analysisResult.value?.districts)
        ? analysisResult.value.districts
        : [];
      setAllDistricts(dList);

      const boundaryRes = boundaryResult.status === 'fulfilled' ? boundaryResult.value : null;

      const normTarget = normalizeName(districtName);
      const matched = dList.find((d) => {
        const dNorm = normalizeName(d.district);
        return (
          dNorm === normTarget ||
          (normTarget.includes('aurangabad') && dNorm.includes('sambhajinagar')) ||
          (normTarget.includes('osmanabad') && dNorm.includes('dharashiv')) ||
          (normTarget === 'mumbai' && dNorm.includes('mumbai'))
        );
      });

      if (!matched) {
        setDistrictSummary(null);
        setLoading(false);
        return;
      }

      setDistrictSummary(matched);

      if (boundaryRes?.features) {
        const mNorm = normalizeName(matched.district);
        const bMatch = boundaryRes.features.find((f) => {
          const bNorm = normalizeName(
            f.properties?.district || f.properties?.dt_nm || f.properties?.NAME_2
          );
          return (
            bNorm === mNorm ||
            (mNorm.includes('sambhajinagar') && bNorm.includes('aurangabad')) ||
            (mNorm.includes('dharashiv') && bNorm.includes('osmanabad')) ||
            (mNorm.includes('mumbai') && bNorm.includes('mumbai')) ||
            (mNorm === 'palghar' && bNorm === 'thane')
          );
        });
        if (bMatch) {
          setDistrictBoundary({ type: 'FeatureCollection', features: [bMatch] });
        }
      }

      try {
        const stationsRes = await getVerifiedStations({ district: matched.district });
        setStations(Array.isArray(stationsRes?.features) ? stationsRes.features : []);
      } catch {
        setStations([]);
      }
    } catch (err) {
      setError(err.message || 'Failed to load district data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDistrictData();
  }, [districtName]);

  const fitBounds = useMemo(() => {
    if (districtBoundary?.features?.[0]?.geometry) {
      return computeBounds(districtBoundary.features[0].geometry);
    }
    return null;
  }, [districtBoundary]);

  const layerConfig = useMemo(
    () => ({
      fill: {
        'fill-color': GOV_PALETTE.governmentBlue,
        'fill-opacity': 0.16,
      },
      line: {
        'line-color': GOV_PALETTE.primaryNavy,
        'line-width': 1.8,
        'line-opacity': 0.85,
      },
    }),
    []
  );

  const markers = useMemo(() => {
    return stations.map((f) => ({
      station_id: f.properties?.station_id,
      name: f.properties?.name || 'Public Charging Station',
      operator: f.properties?.operator || 'Unknown CPO',
      latitude: f.geometry?.coordinates?.[1],
      longitude: f.geometry?.coordinates?.[0],
      power_kw: f.properties?.total_power_kw,
      points: f.properties?.total_charging_points,
      status: f.properties?.status || 'OPERATIONAL',
      is_synthetic: Boolean(f.properties?.is_synthetic),
      source_name: f.properties?.source_name || 'BEE EV Yatra',
      address: f.properties?.address,
      district: f.properties?.district,
      color: f.properties?.is_synthetic ? GOV_PALETTE.warning : GOV_PALETTE.indiaGreen,
    }));
  }, [stations]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  if (loading) {
    return <LoadingSkeleton cards={4} showMap message="Loading district boundary and spatial station metrics..." />;
  }

  if (error) {
    return <ErrorState title="District GIS Error" message={error} onRetry={fetchDistrictData} />;
  }

  if (!districtSummary) {
    const validFiltered = allDistricts.filter((d) =>
      d.district.toLowerCase().includes(searchDistrict.toLowerCase())
    );
    return (
      <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
        <div className="gov-card p-6 md:p-8 text-center space-y-5 border-t-4 border-t-gov-danger">
          <div className="w-12 h-12 mx-auto rounded-lg bg-gov-danger/10 border border-gov-danger/25 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-gov-danger" />
          </div>
          <div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-gov-danger/10 text-gov-danger border border-gov-danger/30">
              DISTRICT NOT FOUND
            </span>
            <h2 className="text-xl font-bold text-ink mt-2">
              No Administrative District Matches &ldquo;{districtName}&rdquo;
            </h2>
            <p className="text-xs text-ink-secondary max-w-md mx-auto mt-1">
              Select from Maharashtra&rsquo;s 36 official VAHAN &amp; Census administrative units below.
            </p>
          </div>

          <div className="max-w-md mx-auto relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-ink-muted" />
            <input
              type="text"
              placeholder="Search 36 districts..."
              value={searchDistrict}
              onChange={(e) => setSearchDistrict(e.target.value)}
              className="gov-input w-full pl-9 pr-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-left max-h-72 overflow-y-auto p-3 gov-card-muted">
            {validFiltered.map((d) => (
              <button
                key={d.district}
                onClick={() => navigate(`/districts/${d.district.toLowerCase().replace(/\s+/g, '-')}`)}
                className="p-2 rounded bg-surface hover:border-gov-interactive border border-line text-xs text-ink transition-colors flex items-center justify-between gap-2"
              >
                <span className="truncate font-medium">{d.district}</span>
                <span className="text-[10px] font-mono text-ink-muted shrink-0">{d.cgi_score}</span>
              </button>
            ))}
          </div>

          <div className="pt-2">
            <Link to="/maharashtra" className="gov-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to All 36 Districts</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const d = districtSummary;
  const isThanePalghar = ['thane', 'palghar'].includes(d.district.toLowerCase());
  const isMumbaiSplit = d.district.toLowerCase().includes('mumbai');
  const fleetTotal = d.total_ev || 1;
  const twPct = Math.round(((d.ev_2w || 0) / fleetTotal) * 100);
  const thwPct = Math.round(((d.ev_3w || 0) / fleetTotal) * 100);
  const fwPct = Math.round(((d.ev_4w || 0) / fleetTotal) * 100);
  const busPct = Math.round(((d.ev_bus || 0) / fleetTotal) * 100);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        breadcrumbs={
          <>
            <Link to="/" className="hover:text-gov-blue">Overview</Link>
            <span>/</span>
            <Link to="/maharashtra" className="hover:text-gov-blue">Maharashtra Analysis</Link>
            <span>/</span>
            <span className="text-ink font-semibold">{d.district}</span>
          </>
        }
        title={`${d.district} District Infrastructure Profile`}
        subtitle={`${d.cgi_category} — Analytical integration of MoRTH VAHAN 4 EV registrations, BEE EV Yatra public dispensers, and MoP 2024 planning adequacy ratios.`}
        scope={`${d.district}, Maharashtra (CGI Rank #${d.cgi_rank ?? '—'})`}
        sourceLabel="MoRTH VAHAN 4, BEE EV Yatra, Census 2011"
        freshness="Oct 2024 Snapshot"
        sourceType="CALCULATED"
        badges={
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-bold font-mono border ${
              d.cgi_score > 80
                ? 'bg-gov-danger/10 text-gov-danger border-gov-danger/30'
                : d.cgi_score > 60
                ? 'bg-gov-warning/15 text-[#A57016] border-gov-warning/30'
                : 'bg-gov-green/10 text-gov-green border-gov-green/30'
            }`}
          >
            CGI {d.cgi_score} / 100
          </span>
        }
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="gov-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <Share2 className="w-3.5 h-3.5 text-gov-blue" />
              <span>{copiedLink ? 'Link Copied' : 'Share'}</span>
            </button>
            <Link to="/maharashtra" className="gov-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All 36 Districts</span>
            </Link>
          </div>
        }
      />

      {isThanePalghar && (
        <div className="gov-card p-3.5 border-l-4 border-l-gov-warning text-xs text-ink-secondary flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#A57016] shrink-0 mt-0.5" />
          <div>
            <strong className="text-ink">Census 2011 Bifurcation Note (Thane &amp; Palghar):</strong>{' '}
            Palghar was carved out of Thane on 1 August 2014. Census polygon layers share the combined envelope, while VAHAN fleet counts and station coordinates are disaggregated specifically for {d.district}.
          </div>
        </div>
      )}

      {isMumbaiSplit && (
        <div className="gov-card p-3.5 border-l-4 border-l-gov-blue text-xs text-ink-secondary flex items-start gap-2.5">
          <Info className="w-4 h-4 text-gov-blue shrink-0 mt-0.5" />
          <div>
            <strong className="text-ink">Greater Mumbai Polygon &amp; Station Envelope Note:</strong>{' '}
            The base district shapefile stores Greater Mumbai as one contiguous polygon, whereas VAHAN splits registrations across Mumbai City and Mumbai Suburban using the 19.00&deg;N latitude join criterion for public stations.
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard
          title="Cumulative EVs"
          value={(d.total_ev || 0).toLocaleString()}
          icon={Car}
          sourceType="OBSERVED"
          sourceLabel="VAHAN 4"
        />
        <MetricCard
          title="Verified Public Stations"
          value={d.verified_stations ?? 0}
          icon={MapPin}
          alertType={d.verified_stations > 0 ? 'success' : 'danger'}
          sourceType="OBSERVED"
          sourceLabel="BEE EV Yatra"
        />
        <MetricCard
          title="Charging Points"
          value={d.verified_charging_points ?? 0}
          subtitle={`${d.total_power_kw || 0} kW installed`}
          icon={Zap}
          alertType="warning"
          sourceType="OBSERVED"
          sourceLabel="BEE EV Yatra"
        />
        <MetricCard
          title="EV-to-Charger Ratio"
          value={d.ev_to_charger_ratio ? `${d.ev_to_charger_ratio}:1` : 'No Chargers'}
          subtitle="MoP Target: ~28:1"
          icon={AlertTriangle}
          alertType="danger"
          sourceType="CALCULATED"
          sourceLabel="Spatial Join"
        />
        <MetricCard
          title="Urban Share"
          value={`${d.urban_pct ?? 0}%`}
          subtitle={`${(d.projected_2024_pop || 0).toLocaleString()} est. pop`}
          icon={Building2}
          sourceType="MODELLED"
          sourceLabel="Census Proj."
        />
      </div>

      {/* Map + Fleet & Policy Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 gov-card overflow-hidden flex flex-col min-w-0">
          <div className="px-4 py-3 border-b border-line bg-surface-muted flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gov-blue" />
              <span className="text-sm font-semibold text-ink">
                {d.district} Spatial Boundary &amp; Public Charging Stations
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-gov-green font-semibold">{stations.length} Public Sites</span>
              <span className="text-ink-muted">EPSG:4326</span>
            </div>
          </div>

          <div className="relative w-full h-[360px] sm:h-[420px]">
            <MapLibreMap
              fitBounds={fitBounds}
              geojsonData={districtBoundary}
              layerConfig={layerConfig}
              markers={markers}
              legendItems={DISTRICT_LEGEND}
              className="w-full h-full rounded-none border-0"
            />
          </div>
        </div>

        <div className="gov-card p-5 flex flex-col justify-between space-y-4 min-w-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-ink-secondary font-semibold font-mono">
                Fleet Mix (VAHAN 4)
              </span>
              <ProvenanceBadge type="OBSERVED" compact />
            </div>

            <div className="space-y-3 text-xs">
              {[
                { label: '2-Wheelers (2W)', count: d.ev_2w, pct: twPct, barColor: 'bg-gov-blue' },
                { label: '4-Wheelers (LMV)', count: d.ev_4w, pct: fwPct, barColor: 'bg-gov-interactive' },
                { label: '3-Wheelers (3W)', count: d.ev_3w, pct: thwPct, barColor: 'bg-gov-green' },
                { label: 'Commercial Buses', count: d.ev_bus, pct: busPct, barColor: 'bg-gov-saffron' },
              ].map((seg) => (
                <div key={seg.label}>
                  <div className="flex justify-between text-ink-secondary mb-1">
                    <span>{seg.label}</span>
                    <span className="font-bold font-mono text-ink tabular-nums">
                      {(seg.count || 0).toLocaleString()} ({seg.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-elevated overflow-hidden">
                    <div className={`h-full rounded-full ${seg.barColor}`} style={{ width: `${seg.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="gov-card-muted p-3.5 text-xs space-y-1.5 border-l-4 border-l-gov-saffron">
            <div className="flex items-center gap-1.5 font-semibold text-ink">
              <ShieldCheck className="w-4 h-4 text-gov-saffron shrink-0" />
              <span>MoP Planning Ratio Assessment</span>
            </div>
            <p className="text-ink-secondary leading-relaxed text-[11px]">
              {d.verified_stations > 0 ? (
                <>
                  {d.district} currently operates <strong className="text-ink">{d.verified_stations} public stations</strong> ({d.verified_charging_points} pts) serving <strong className="text-ink">{d.total_ev?.toLocaleString()} EVs</strong>. Reaching a 1:28 benchmark implies roughly{' '}
                  <strong className="text-gov-blue font-mono">
                    {Math.max(1, Math.round((d.total_ev || 1) / 28 - (d.verified_charging_points || 0))).toLocaleString()} additional public points
                  </strong>.
                </>
              ) : (
                <>
                  <strong className="text-gov-danger">Zero-Charger District:</strong> Zero verified BEE EV Yatra stations recorded for {d.total_ev?.toLocaleString()} registered EVs. Immediate public fast-charging allocation is recommended.
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Stations Table */}
      <div className="gov-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-line bg-surface-muted flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-ink flex items-center gap-2">
              <Zap className="w-4 h-4 text-gov-green" />
              <span>Verified Public Stations in {d.district}</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-gov-green/10 text-gov-green border border-gov-green/25">
                {stations.length} Sites
              </span>
            </h3>
          </div>
          <ProvenanceBadge type="OBSERVED" compact />
        </div>

        {stations.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="gov-table-head font-mono text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-4">Station Name</th>
                  <th className="py-2.5 px-4">CPO / Operator</th>
                  <th className="py-2.5 px-4">Location / Address</th>
                  <th className="py-2.5 px-4">Points</th>
                  <th className="py-2.5 px-4">Rated Power</th>
                  <th className="py-2.5 px-4">Access</th>
                  <th className="py-2.5 px-4">Source</th>
                  <th className="py-2.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {stations.map((st, idx) => {
                  const p = st.properties || {};
                  return (
                    <tr key={p.station_id || idx} className="hover:bg-surface-muted transition-colors">
                      <td className="py-2.5 px-4 font-semibold text-ink">
                        {p.name || 'Public Station'}
                        {p.station_id && <div className="text-[10px] font-mono text-ink-muted">{p.station_id}</div>}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-gov-blue">{p.operator || 'N/A'}</td>
                      <td className="py-2.5 px-4 text-ink-secondary max-w-xs truncate">{p.address || `${d.district}, Maharashtra`}</td>
                      <td className="py-2.5 px-4 font-mono font-bold text-ink">{p.total_charging_points ?? 'N/A'}</td>
                      <td className="py-2.5 px-4 font-mono text-[#A57016] font-semibold">
                        {p.total_power_kw ? `${p.total_power_kw} kW` : 'N/A'}
                      </td>
                      <td className="py-2.5 px-4 text-ink-secondary capitalize">
                        {p.access_type?.toLowerCase() || 'Public'} &bull; {p.pricing_type?.toLowerCase() || 'Paid'}
                      </td>
                      <td className="py-2.5 px-4 text-[11px] font-mono text-ink-muted">{p.source_name || 'BEE EV Yatra'}</td>
                      <td className="py-2.5 px-4 text-right">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-gov-green/10 text-gov-green border border-gov-green/25">
                          {p.status || 'OPERATIONAL'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <EmptyState
              icon={AlertTriangle}
              title={`No Public Stations Recorded in ${d.district}`}
              description={`BEE EV Yatra records show zero active public charging facilities in ${d.district} against ${d.total_ev?.toLocaleString()} EVs.`}
              action={
                <Link to="/site-recommendations" className="gov-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Explore Priority Siting Candidates</span>
                </Link>
              }
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default DistrictDetailPage;
