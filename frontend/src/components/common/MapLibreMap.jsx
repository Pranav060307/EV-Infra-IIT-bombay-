import React, { useEffect, useRef, useState, useMemo } from 'react';
import maplibregl from 'maplibre-gl';
import {
  Layers,
  AlertCircle,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  X,
  Copy,
  Check,
  Eye,
  EyeOff,
  Search,
  MapPin,
} from 'lucide-react';
import { GOV_PALETTE } from '../../theme/tokens';

// Authoritative Free Raster Basemap Providers
const TILE_PROVIDERS = {
  esri_light: {
    name: 'ESRI Light Gray Canvas (Govt GIS)',
    label: 'Light Canvas',
    type: 'composite',
    base: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    ref: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri, HERE, Garmin, OpenStreetMap contributors',
    maxZoom: 16,
  },
  osm_standard: {
    name: 'OpenStreetMap Street & Roads',
    label: 'Street / OSM',
    type: 'single',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    maxZoom: 19,
  },
  esri_dark: {
    name: 'ESRI Dark Gray Canvas',
    label: 'Dark Canvas',
    type: 'composite',
    base: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    ref: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri, HERE, Garmin, OpenStreetMap contributors',
    maxZoom: 16,
  },
  satellite: {
    name: 'ESRI World Imagery (Satellite)',
    label: 'Satellite',
    type: 'single',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri, Earthstar Geographics',
    maxZoom: 18,
  },
};

const buildMapStyle = (providerKey) => {
  const provider = TILE_PROVIDERS[providerKey] || TILE_PROVIDERS.esri_light;

  if (provider.type === 'composite') {
    return {
      version: 8,
      glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
      sources: {
        'composite-base': {
          type: 'raster',
          tiles: [provider.base],
          tileSize: 256,
          attribution: provider.attribution,
          maxzoom: provider.maxZoom,
        },
        'composite-ref': {
          type: 'raster',
          tiles: [provider.ref],
          tileSize: 256,
          maxzoom: provider.maxZoom,
        },
      },
      layers: [
        { id: 'base-layer', type: 'raster', source: 'composite-base', minzoom: 0, maxzoom: provider.maxZoom },
        { id: 'ref-layer', type: 'raster', source: 'composite-ref', minzoom: 0, maxzoom: provider.maxZoom },
      ],
    };
  }

  return {
    version: 8,
    glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
    sources: {
      'single-base': {
        type: 'raster',
        tiles: [provider.url],
        tileSize: 256,
        attribution: provider.attribution,
        maxzoom: provider.maxZoom,
      },
    },
    layers: [
      { id: 'base-layer', type: 'raster', source: 'single-base', minzoom: 0, maxzoom: provider.maxZoom },
    ],
  };
};

const DEFAULT_LEGEND_ITEMS = [
  { color: GOV_PALETTE.indiaGreen, label: 'Operational Hub' },
  { color: GOV_PALETTE.governmentBlue, label: 'Candidate / Planned' },
  { color: GOV_PALETTE.indiaSaffron, label: 'Interchange / Substation' },
  { color: GOV_PALETTE.danger, label: 'Critical Deficit / Void' },
];

export const MapLibreMap = ({
  center = [75.7139, 19.7515],
  zoom = 6,
  geojsonData = null,
  layerConfig = null,
  markers = [],
  className = 'w-full h-full min-h-[340px]',
  onSelectFeature = null,
  onSelectMarker = null,
  fitBounds = null,
  initialProvider = 'esri_light',
  legendItems = null,
  showSearch = true,
}) => {
  const mapContainer = useRef(null);
  const mapWrapperRef = useRef(null);
  const mapRef = useRef(null);

  // Refs prevent stale closures inside map event listeners bound once at mount
  const onSelectFeatureRef = useRef(onSelectFeature);
  const onSelectMarkerRef = useRef(onSelectMarker);
  const centerRef = useRef(center);
  const zoomRef = useRef(zoom);
  const fitBoundsRef = useRef(fitBounds);
  const prevFitBoundsKeyRef = useRef('');
  const mountedCameraSetRef = useRef(false);

  useEffect(() => {
    onSelectFeatureRef.current = onSelectFeature;
  }, [onSelectFeature]);

  useEffect(() => {
    onSelectMarkerRef.current = onSelectMarker;
  }, [onSelectMarker]);

  useEffect(() => {
    centerRef.current = center;
    zoomRef.current = zoom;
  }, [center, zoom]);

  useEffect(() => {
    fitBoundsRef.current = fitBounds;
  }, [fitBounds]);

  const [activeProviderKey, setActiveProviderKey] = useState(initialProvider);
  const [styleRevision, setStyleRevision] = useState(0);
  const [mapError, setMapError] = useState(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [showLayerSelector, setShowLayerSelector] = useState(false);
  const [showLegend, setShowLegend] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cursorCoords, setCursorCoords] = useState(null);
  const [selectedStation, setSelectedStation] = useState(null);
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [mapSearch, setMapSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const [visibleLayers, setVisibleLayers] = useState({
    stations: true,
    boundaries: true,
  });

  const activeProvider = TILE_PROVIDERS[activeProviderKey] || TILE_PROVIDERS.esri_light;
  const activeLegend = legendItems || DEFAULT_LEGEND_ITEMS;

  // Build searchable index of markers and GeoJSON polygons
  const searchResults = useMemo(() => {
    const q = mapSearch.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    (markers || []).forEach((m, idx) => {
      const lng = typeof m.lng === 'number' ? m.lng : m.longitude;
      const lat = typeof m.lat === 'number' ? m.lat : m.latitude;
      if (typeof lng !== 'number' || typeof lat !== 'number' || Number.isNaN(lng) || Number.isNaN(lat)) return;
      const label = m.name || m.title || m.station_id || `Feature ${idx + 1}`;
      const hay = `${label} ${m.district || ''} ${m.operator || ''} ${m.category || ''}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({ kind: 'marker', label, sub: m.district || m.operator || 'Station', lng, lat, raw: m });
      }
    });

    (geojsonData?.features || []).forEach((f, idx) => {
      const p = f.properties || {};
      const label = p.district || p.name || p.cell_id || p.grid_id;
      if (!label) return;
      if (String(label).toLowerCase().includes(q)) {
        let lng = null;
        let lat = null;
        const g = f.geometry;
        if (g?.type === 'Polygon' && g.coordinates?.[0]?.length) {
          const ring = g.coordinates[0];
          lng = ring.reduce((s, c) => s + c[0], 0) / ring.length;
          lat = ring.reduce((s, c) => s + c[1], 0) / ring.length;
        } else if (g?.type === 'MultiPolygon' && g.coordinates?.[0]?.[0]?.length) {
          const ring = g.coordinates[0][0];
          lng = ring.reduce((s, c) => s + c[0], 0) / ring.length;
          lat = ring.reduce((s, c) => s + c[1], 0) / ring.length;
        }
        if (lng !== null && lat !== null) {
          results.push({ kind: 'feature', label: String(label), sub: 'Boundary / Cell', lng, lat, props: p });
        }
      }
    });

    return results.slice(0, 8);
  }, [mapSearch, markers, geojsonData]);

  // ---------------------------------------------------------------------------
  // 1. INITIALIZE MAP INSTANCE ONCE
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!mapContainer.current) return;

    try {
      const style = buildMapStyle(activeProviderKey);
      const map = new maplibregl.Map({
        container: mapContainer.current,
        style,
        center: centerRef.current,
        zoom: zoomRef.current,
        attributionControl: false,
      });

      map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

      map.on('load', () => {
        setMapLoaded(true);
        setMapError(null);
      });

      map.on('mousemove', (e) => {
        if (!e.lngLat) return;
        setCursorCoords({
          lng: e.lngLat.lng.toFixed(4),
          lat: e.lngLat.lat.toFixed(4),
          zoom: map.getZoom().toFixed(1),
        });
      });

      map.on('error', (e) => {
        if (e?.error?.status && e.error.status !== 404) {
          console.warn('MapLibre tile warning:', e.error.message);
        }
      });

      map.on('click', (e) => {
        if (!map.isStyleLoaded()) return;

        // 1. Clusters
        if (map.getLayer('clusters')) {
          const clusterFeatures = map.queryRenderedFeatures(e.point, { layers: ['clusters'] });
          if (clusterFeatures.length > 0) {
            const clusterId = clusterFeatures[0].properties.cluster_id;
            const source = map.getSource('stations-clustered-source');
            if (source) {
              source.getClusterExpansionZoom(clusterId, (err, targetZoom) => {
                if (err) return;
                map.easeTo({
                  center: clusterFeatures[0].geometry.coordinates,
                  zoom: targetZoom + 0.5,
                  duration: 450,
                });
              });
            }
            return;
          }
        }

        // 2. Unclustered Point Markers
        if (map.getLayer('unclustered-point')) {
          const pointFeatures = map.queryRenderedFeatures(e.point, { layers: ['unclustered-point'] });
          if (pointFeatures.length > 0) {
            const feat = pointFeatures[0];
            const coords = feat.geometry.coordinates;
            const payload = {
              ...feat.properties,
              coordinates: [coords[1], coords[0]],
            };
            setSelectedStation(payload);
            if (onSelectMarkerRef.current) {
              onSelectMarkerRef.current(payload);
            }
            return;
          }
        }

        // 3. Polygon / Boundary Features
        if (map.getLayer('custom-geojson-fill') && onSelectFeatureRef.current) {
          const boundaryFeatures = map.queryRenderedFeatures(e.point, { layers: ['custom-geojson-fill'] });
          if (boundaryFeatures.length > 0) {
            onSelectFeatureRef.current(boundaryFeatures[0].properties);
          }
        }
      });

      ['clusters', 'unclustered-point', 'custom-geojson-fill'].forEach((layerId) => {
        map.on('mouseenter', layerId, () => {
          map.getCanvas().style.cursor = 'pointer';
        });
        map.on('mouseleave', layerId, () => {
          map.getCanvas().style.cursor = '';
        });
      });

      mapRef.current = map;

      const resizeObserver = new ResizeObserver(() => {
        if (mapRef.current) mapRef.current.resize();
      });
      resizeObserver.observe(mapContainer.current);

      return () => {
        resizeObserver.disconnect();
        map.remove();
        mapRef.current = null;
      };
    } catch (err) {
      console.error('Failed to initialize MapLibre map:', err);
      setMapError(err.message || 'WebGL / Map canvas initialization failed.');
    }
  }, []);

  // ---------------------------------------------------------------------------
  // 2. REACTIVE CAMERA POSITIONING WHEN PARENT UPDATES CENTER / ZOOM
  // ---------------------------------------------------------------------------
  const centerLng = Array.isArray(center) ? center[0] : 75.7139;
  const centerLat = Array.isArray(center) ? center[1] : 19.7515;

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    if (!mountedCameraSetRef.current) {
      mountedCameraSetRef.current = true;
      return;
    }
    if (!fitBoundsRef.current && typeof centerLng === 'number' && typeof centerLat === 'number') {
      map.flyTo({
        center: [centerLng, centerLat],
        zoom: zoom,
        duration: 700,
        essential: true,
      });
    }
  }, [centerLng, centerLat, zoom, mapLoaded]);

  // ---------------------------------------------------------------------------
  // 3. BASEMAP SWITCHING WITHOUT WIPING LAYERS OR CAMERA
  // ---------------------------------------------------------------------------
  const switchProvider = (key) => {
    if (!mapRef.current || key === activeProviderKey) return;
    setActiveProviderKey(key);
    setShowLayerSelector(false);
    try {
      const map = mapRef.current;
      map.setStyle(buildMapStyle(key));
      map.once('styledata', () => {
        setStyleRevision((r) => r + 1);
      });
    } catch (err) {
      console.error('Failed to change basemap provider:', err);
    }
  };

  // ---------------------------------------------------------------------------
  // 4. CONTROLS & SEARCH JUMP HANDLERS
  // ---------------------------------------------------------------------------
  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();

  const handleResetView = () => {
    if (!mapRef.current) return;
    if (fitBounds && Array.isArray(fitBounds) && fitBounds.length === 4) {
      mapRef.current.fitBounds(fitBounds, { padding: 36, duration: 700 });
    } else {
      mapRef.current.flyTo({ center: [centerLng, centerLat], zoom, duration: 700 });
    }
  };

  const handleToggleFullscreen = () => {
    if (!mapWrapperRef.current) return;
    if (!document.fullscreenElement) {
      mapWrapperRef.current
        .requestFullscreen()
        .then(() => {
          setIsFullscreen(true);
          setTimeout(() => mapRef.current?.resize(), 200);
        })
        .catch(() => {});
    } else {
      document
        .exitFullscreen()
        .then(() => {
          setIsFullscreen(false);
          setTimeout(() => mapRef.current?.resize(), 200);
        })
        .catch(() => {});
    }
  };

  const toggleLayerVisibility = (layerKey) => {
    setVisibleLayers((prev) => {
      const next = { ...prev, [layerKey]: !prev[layerKey] };
      const map = mapRef.current;
      if (!map || !mapLoaded || !map.isStyleLoaded()) return next;

      if (layerKey === 'boundaries') {
        const visibility = next.boundaries ? 'visible' : 'none';
        if (map.getLayer('custom-geojson-fill')) map.setLayoutProperty('custom-geojson-fill', 'visibility', visibility);
        if (map.getLayer('custom-geojson-line')) map.setLayoutProperty('custom-geojson-line', 'visibility', visibility);
      } else if (layerKey === 'stations') {
        const visibility = next.stations ? 'visible' : 'none';
        ['clusters', 'cluster-count', 'unclustered-point'].forEach((id) => {
          if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', visibility);
        });
      }
      return next;
    });
  };

  const handleSearchPick = (item) => {
    setMapSearch('');
    setSearchFocused(false);
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: [item.lng, item.lat],
        zoom: item.kind === 'marker' ? 12 : 9,
        duration: 750,
      });
    }
    if (item.kind === 'marker') {
      const m = item.raw;
      const payload = {
        ...m,
        id: m.station_id || m.id,
        name: m.name || m.title,
        coordinates: [item.lat, item.lng],
      };
      setSelectedStation(payload);
      if (onSelectMarkerRef.current) onSelectMarkerRef.current(payload);
    } else if (item.kind === 'feature' && onSelectFeatureRef.current) {
      onSelectFeatureRef.current(item.props);
    }
  };

  // ---------------------------------------------------------------------------
  // 5. RENDER BOUNDARY GEOJSON LAYER
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const renderBoundary = () => {
      if (!map.isStyleLoaded()) return;

      const sourceId = 'boundary-geojson-source';
      const existingSource = map.getSource(sourceId);
      const safeData = geojsonData || { type: 'FeatureCollection', features: [] };

      const fillColor = layerConfig?.fill?.['fill-color'] || GOV_PALETTE.governmentBlue;
      const fillOpacity = layerConfig?.fill?.['fill-opacity'] !== undefined ? layerConfig.fill['fill-opacity'] : 0.16;
      const lineColor = layerConfig?.line?.['line-color'] || GOV_PALETTE.primaryNavy;
      const lineWidth = layerConfig?.line?.['line-width'] || 1.4;
      const lineOpacity = layerConfig?.line?.['line-opacity'] !== undefined ? layerConfig.line['line-opacity'] : 0.75;

      if (existingSource) {
        existingSource.setData(safeData);
        if (map.getLayer('custom-geojson-fill')) {
          map.setPaintProperty('custom-geojson-fill', 'fill-color', fillColor);
          map.setPaintProperty('custom-geojson-fill', 'fill-opacity', fillOpacity);
        }
        if (map.getLayer('custom-geojson-line')) {
          map.setPaintProperty('custom-geojson-line', 'line-color', lineColor);
          map.setPaintProperty('custom-geojson-line', 'line-width', lineWidth);
          map.setPaintProperty('custom-geojson-line', 'line-opacity', lineOpacity);
        }
      } else if (geojsonData) {
        map.addSource(sourceId, { type: 'geojson', data: safeData });

        if (!map.getLayer('custom-geojson-fill')) {
          map.addLayer({
            id: 'custom-geojson-fill',
            type: 'fill',
            source: sourceId,
            paint: { 'fill-color': fillColor, 'fill-opacity': fillOpacity },
            layout: { visibility: visibleLayers.boundaries ? 'visible' : 'none' },
          });
        }

        if (!map.getLayer('custom-geojson-line')) {
          map.addLayer({
            id: 'custom-geojson-line',
            type: 'line',
            source: sourceId,
            paint: { 'line-color': lineColor, 'line-width': lineWidth, 'line-opacity': lineOpacity },
            layout: { visibility: visibleLayers.boundaries ? 'visible' : 'none' },
          });
        }
      }

      // Only fit bounds when fitBounds prop actually changes, NOT when changing basemap styles
      if (fitBounds && Array.isArray(fitBounds) && fitBounds.length === 4) {
        const key = fitBounds.map((v) => Number(v).toFixed(4)).join(',');
        if (prevFitBoundsKeyRef.current !== key) {
          prevFitBoundsKeyRef.current = key;
          map.fitBounds(fitBounds, { padding: 36, duration: 750 });
        }
      }
    };

    if (map.isStyleLoaded()) {
      renderBoundary();
    } else {
      map.once('styledata', renderBoundary);
    }
  }, [geojsonData, layerConfig, mapLoaded, styleRevision, fitBounds]);

  // ---------------------------------------------------------------------------
  // 6. CLUSTERED POINTS & SEMANTIC COLORED MARKERS
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const validMarkers = (markers || []).filter((m) => {
      const lng = typeof m.lng === 'number' ? m.lng : m.longitude;
      const lat = typeof m.lat === 'number' ? m.lat : m.latitude;
      return (
        typeof lng === 'number' &&
        typeof lat === 'number' &&
        !Number.isNaN(lng) &&
        !Number.isNaN(lat) &&
        lng >= -180 &&
        lng <= 180 &&
        lat >= -90 &&
        lat <= 90
      );
    });

    const stationsGeoJSON = {
      type: 'FeatureCollection',
      features: validMarkers.map((m, idx) => ({
        type: 'Feature',
        id: idx,
        geometry: {
          type: 'Point',
          coordinates: [
            typeof m.lng === 'number' ? m.lng : m.longitude,
            typeof m.lat === 'number' ? m.lat : m.latitude,
          ],
        },
        properties: {
          id: m.station_id || m.id || `PT-${idx + 1}`,
          name: m.name || m.title || 'Public Charging Station',
          operator: m.operator || 'CPO / Authority',
          power_kw: m.power_kw ?? m.total_power_kw ?? null,
          points: m.points ?? m.total_charging_points ?? null,
          status: m.status || 'OPERATIONAL',
          is_synthetic: Boolean(m.is_synthetic),
          source_name: m.source_name || 'BEE EV Yatra',
          address: m.address || null,
          city: m.city || null,
          district: m.district || null,
          state: m.state || 'Maharashtra',
          connector_types: m.connector_types || 'CCS-2 / Type-2 AC',
          pricing_type: m.pricing_type || 'PAID',
          access_type: m.access_type || 'PUBLIC',
          color: m.color || '',
        },
      })),
    };

    const sourceId = 'stations-clustered-source';

    const renderStationLayers = () => {
      if (!map.isStyleLoaded()) return;
      const existingSource = map.getSource(sourceId);

      if (existingSource) {
        existingSource.setData(stationsGeoJSON);
      } else {
        map.addSource(sourceId, {
          type: 'geojson',
          data: stationsGeoJSON,
          cluster: true,
          clusterMaxZoom: 12,
          clusterRadius: 46,
        });

        if (!map.getLayer('clusters')) {
          map.addLayer({
            id: 'clusters',
            type: 'circle',
            source: sourceId,
            filter: ['has', 'point_count'],
            paint: {
              'circle-color': [
                'step',
                ['get', 'point_count'],
                GOV_PALETTE.governmentBlue,
                10,
                GOV_PALETTE.secondaryNavy,
                25,
                GOV_PALETTE.primaryNavy,
              ],
              'circle-radius': ['step', ['get', 'point_count'], 15, 10, 20, 25, 25],
              'circle-stroke-width': 2,
              'circle-stroke-color': '#FFFFFF',
              'circle-opacity': 0.94,
            },
            layout: { visibility: visibleLayers.stations ? 'visible' : 'none' },
          });
        }

        if (!map.getLayer('cluster-count')) {
          map.addLayer({
            id: 'cluster-count',
            type: 'symbol',
            source: sourceId,
            filter: ['has', 'point_count'],
            layout: {
              'text-field': '{point_count_abbreviated}',
              'text-size': 11,
              'text-font': ['Open Sans Semibold'],
              visibility: visibleLayers.stations ? 'visible' : 'none',
            },
            paint: { 'text-color': '#FFFFFF' },
          });
        }

        if (!map.getLayer('unclustered-point')) {
          map.addLayer({
            id: 'unclustered-point',
            type: 'circle',
            source: sourceId,
            filter: ['!', ['has', 'point_count']],
            paint: {
              'circle-color': [
                'case',
                ['boolean', ['get', 'is_synthetic'], false],
                GOV_PALETTE.warning,
                ['!=', ['get', 'color'], ''],
                ['get', 'color'],
                ['==', ['get', 'status'], 'PLANNED'],
                GOV_PALETTE.warning,
                ['==', ['get', 'status'], 'CANDIDATE'],
                GOV_PALETTE.governmentBlue,
                GOV_PALETTE.indiaGreen,
              ],
              'circle-radius': 6.5,
              'circle-stroke-width': 2,
              'circle-stroke-color': '#FFFFFF',
              'circle-opacity': 0.96,
            },
            layout: { visibility: visibleLayers.stations ? 'visible' : 'none' },
          });
        }
      }
    };

    if (map.isStyleLoaded()) {
      renderStationLayers();
    } else {
      map.once('styledata', renderStationLayers);
    }
  }, [markers, mapLoaded, styleRevision]);

  const handleCopyCoords = () => {
    if (!selectedStation?.coordinates) return;
    const [lat, lng] = selectedStation.coordinates;
    navigator.clipboard.writeText(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 1800);
  };

  return (
    <div
      ref={mapWrapperRef}
      className={`relative overflow-hidden rounded-lg bg-gov-map border border-line shadow-card ${className}`}
    >
      {/* MapLibre Canvas */}
      <div ref={mapContainer} className="w-full h-full min-h-[340px]" />

      {/* TOP-LEFT IN-MAP SEARCH CONTROL */}
      {showSearch && (
        <div className="absolute top-3 left-3 z-20 w-56 sm:w-64">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={mapSearch}
              onChange={(e) => setMapSearch(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              placeholder="Find station or boundary..."
              aria-label="Search map features"
              className="w-full bg-surface border border-line rounded-md pl-8 pr-7 py-1.5 text-xs text-ink placeholder-ink-muted shadow-card focus:outline-none focus:border-gov-interactive"
            />
            {mapSearch && (
              <button
                onClick={() => setMapSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {searchFocused && searchResults.length > 0 && (
            <div className="mt-1 bg-surface border border-line rounded-md shadow-panel py-1 max-h-56 overflow-y-auto text-xs">
              {searchResults.map((item, idx) => (
                <button
                  key={idx}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSearchPick(item);
                  }}
                  className="w-full text-left px-2.5 py-1.5 hover:bg-surface-muted flex items-center justify-between gap-2"
                >
                  <span className="font-medium text-ink truncate">{item.label}</span>
                  <span className="text-[10px] font-mono text-ink-muted shrink-0">{item.sub}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TOP-RIGHT MAP TOOLBAR */}
      <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-2">
        <div className="flex items-center gap-1 p-1 rounded-md bg-surface border border-line shadow-card">
          <button
            onClick={() => setShowLayerSelector((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
              showLayerSelector
                ? 'bg-gov-blue text-white'
                : 'text-ink-secondary hover:bg-surface-elevated hover:text-ink'
            }`}
            title="Switch basemap style & toggle layers"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{activeProvider.label}</span>
          </button>

          <span className="h-4 w-[1px] bg-line" />

          <button
            onClick={handleResetView}
            className="p-1.5 rounded text-ink-secondary hover:text-ink hover:bg-surface-elevated transition-colors"
            title="Reset map extent"
            aria-label="Reset map extent"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleToggleFullscreen}
            className="p-1.5 rounded text-ink-secondary hover:text-ink hover:bg-surface-elevated transition-colors"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen map'}
            aria-label="Toggle fullscreen map"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <span className="h-4 w-[1px] bg-line" />

          <button
            onClick={handleZoomIn}
            className="p-1.5 rounded text-ink-secondary hover:text-ink hover:bg-surface-elevated transition-colors"
            title="Zoom in"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded text-ink-secondary hover:text-ink hover:bg-surface-elevated transition-colors"
            title="Zoom out"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
        </div>

        {showLayerSelector && (
          <div className="w-64 p-3 bg-surface border border-line rounded-lg shadow-panel text-xs space-y-2.5 z-30">
            <div className="text-[10px] font-bold text-ink-muted uppercase tracking-wider font-mono">
              Cartographic Basemap
            </div>
            <div className="space-y-1">
              {Object.entries(TILE_PROVIDERS).map(([key, provider]) => (
                <button
                  key={key}
                  onClick={() => switchProvider(key)}
                  className={`w-full text-left px-2.5 py-1.5 rounded flex items-center justify-between transition-colors ${
                    activeProviderKey === key
                      ? 'bg-gov-blue text-white font-semibold'
                      : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  <span>{provider.name}</span>
                  {activeProviderKey === key && <span>&#10003;</span>}
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-line space-y-1.5">
              <div className="text-[10px] font-bold text-ink-muted uppercase tracking-wider font-mono">
                Vector Overlays
              </div>
              <div className="flex items-center justify-between px-1 text-ink">
                <span>Point Markers</span>
                <button
                  onClick={() => toggleLayerVisibility('stations')}
                  className="p-1 rounded hover:bg-surface-muted text-gov-blue"
                  aria-label="Toggle charging stations layer"
                >
                  {visibleLayers.stations ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-ink-muted" />}
                </button>
              </div>
              <div className="flex items-center justify-between px-1 text-ink">
                <span>Boundaries &amp; Grids</span>
                <button
                  onClick={() => toggleLayerVisibility('boundaries')}
                  className="p-1 rounded hover:bg-surface-muted text-gov-blue"
                  aria-label="Toggle boundaries layer"
                >
                  {visibleLayers.boundaries ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-ink-muted" />}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM STATUS BAR: COORDINATES + ATTRIBUTION */}
      <div className="absolute bottom-1.5 left-28 right-2 z-10 flex items-center justify-between gap-2 pointer-events-none text-[10px] text-ink-secondary">
        <div className="px-2 py-0.5 rounded bg-surface border border-line font-mono pointer-events-auto shadow-sm truncate">
          {cursorCoords ? (
            <span>
              Lat {cursorCoords.lat}&deg; &bull; Lon {cursorCoords.lng}&deg; &bull; Z{cursorCoords.zoom}
            </span>
          ) : (
            <span>CRS: EPSG:4326 (WGS 84)</span>
          )}
        </div>

        <div className="hidden sm:block px-2 py-0.5 rounded bg-surface border border-line pointer-events-auto truncate max-w-xs">
          <span dangerouslySetInnerHTML={{ __html: activeProvider.attribution }} />
        </div>
      </div>

      {/* BOTTOM-RIGHT LEGEND */}
      <div className="absolute bottom-8 right-3 z-20">
        {showLegend ? (
          <div className="p-2.5 rounded-md bg-surface border border-line shadow-panel text-xs space-y-1.5 max-w-[230px]">
            <div className="flex items-center justify-between pb-1 border-b border-line gap-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted font-mono">
                Legend
              </span>
              <button
                onClick={() => setShowLegend(false)}
                className="text-ink-muted hover:text-ink text-[10px] font-mono"
              >
                Hide
              </button>
            </div>
            <div className="space-y-1 text-[11px] text-ink">
              {activeLegend.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white shrink-0 shadow-xs"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowLegend(true)}
            className="px-2.5 py-1 rounded bg-surface border border-line text-[11px] font-medium text-ink-secondary hover:text-ink shadow-card"
          >
            Legend
          </button>
        )}
      </div>

      {/* STATION / MARKER INSPECTOR DRAWER */}
      {selectedStation && (
        <div className="absolute top-12 left-3 w-72 sm:w-80 max-h-[82%] overflow-y-auto bg-surface border border-line rounded-lg shadow-panel p-3.5 text-xs space-y-3 z-30">
          <div className="flex items-start justify-between pb-2 border-b border-line gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold font-mono border ${
                    selectedStation.is_synthetic
                      ? 'bg-gov-warning/15 text-[#A57016] border-gov-warning/30'
                      : 'bg-gov-green/15 text-gov-green border-gov-green/30'
                  }`}
                >
                  {selectedStation.is_synthetic ? 'SYNTHETIC' : selectedStation.status}
                </span>
                <span className="text-[10px] text-ink-muted font-mono truncate">
                  {selectedStation.id}
                </span>
              </div>
              <h4 className="text-sm font-bold text-ink mt-1 leading-snug">
                {selectedStation.name}
              </h4>
            </div>
            <button
              onClick={() => setSelectedStation(null)}
              className="p-1 rounded hover:bg-surface-muted text-ink-muted hover:text-ink shrink-0"
              aria-label="Close marker inspector"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-2.5 rounded bg-surface-muted border border-line space-y-1.5 text-ink-secondary">
            <div className="flex justify-between gap-2">
              <span>Operator / Authority:</span>
              <span className="font-semibold text-ink text-right">{selectedStation.operator || 'N/A'}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Location:</span>
              <span className="text-right font-medium text-ink truncate max-w-[165px]">
                {selectedStation.address || `${selectedStation.district || 'Maharashtra'}, India`}
              </span>
            </div>
            <div className="flex justify-between items-center pt-1 border-t border-line">
              <span>Lat / Lon:</span>
              {selectedStation.coordinates ? (
                <button
                  onClick={handleCopyCoords}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-gov-blue hover:underline"
                  title="Copy coordinates"
                >
                  <span>
                    {selectedStation.coordinates[0]?.toFixed(4)}, {selectedStation.coordinates[1]?.toFixed(4)}
                  </span>
                  {copiedCoords ? <Check className="w-3 h-3 text-gov-green" /> : <Copy className="w-3 h-3" />}
                </button>
              ) : (
                <span>N/A</span>
              )}
            </div>
          </div>

          {(selectedStation.points !== null || selectedStation.power_kw !== null) && (
            <div className="p-2.5 rounded bg-surface-muted border border-line space-y-1 text-ink-secondary">
              {selectedStation.points !== null && (
                <div className="flex justify-between">
                  <span>Charging Points:</span>
                  <span className="font-bold text-gov-green font-mono">{selectedStation.points} pts</span>
                </div>
              )}
              {selectedStation.power_kw !== null && (
                <div className="flex justify-between">
                  <span>Rated Capacity:</span>
                  <span className="font-bold text-ink font-mono">{selectedStation.power_kw} kW</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Connectors:</span>
                <span className="font-medium text-ink">{selectedStation.connector_types || 'CCS-2 / Type-2'}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted pt-1 border-t border-line">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3 text-gov-blue" />
              {selectedStation.source_name || 'BEE EV Yatra'}
            </span>
            <span>{selectedStation.is_synthetic ? 'Sandbox' : 'Observed Site'}</span>
          </div>
        </div>
      )}

      {/* NON-FATAL MAP ERROR OVERLAY */}
      {mapError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-canvas text-ink p-6 z-30">
          <AlertCircle className="w-9 h-9 text-gov-danger mb-2" />
          <h4 className="text-sm font-semibold text-ink">Map Rendering Notice</h4>
          <p className="text-xs text-ink-secondary mt-1 max-w-md text-center">{mapError}</p>
          <button
            onClick={() => window.location.reload()}
            className="gov-btn-primary mt-4 px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload Map Canvas</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default MapLibreMap;
