import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { MapWard, GeoCluster } from '../../services/types';
import { Skeleton } from '../ui/ErrorState';
import { Search, RotateCcw, MapPin, X, Compass, Navigation } from 'lucide-react';
import { playTick } from '../../utils/sounds';

interface HotspotMapProps {
  data: MapWard[];
  geoClusters?: GeoCluster[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const CITY_PRESETS: { label: string; city: string; center: [number, number]; zoom: number }[] = [
  { label: 'All India', city: 'ALL', center: [78.9629, 22.5937], zoom: 4.3 },
  { label: 'Indore', city: 'Indore', center: [75.8577, 22.7196], zoom: 11.6 },
  { label: 'Delhi NCR', city: 'Delhi', center: [77.2167, 28.6315], zoom: 10.8 },
  { label: 'Mumbai', city: 'Mumbai', center: [72.8777, 19.076], zoom: 11.2 },
  { label: 'Bengaluru', city: 'Bengaluru', center: [77.5946, 12.9716], zoom: 11.2 },
  { label: 'Lucknow', city: 'Lucknow', center: [80.9462, 26.8467], zoom: 11.5 },
  { label: 'Hyderabad', city: 'Hyderabad', center: [78.4867, 17.385], zoom: 11.5 },
  { label: 'Jaipur', city: 'Jaipur', center: [75.7873, 26.9124], zoom: 11.5 },
  { label: 'Kolkata', city: 'Kolkata', center: [88.3639, 22.5726], zoom: 11.5 },
  { label: 'Pune', city: 'Pune', center: [73.8567, 18.5204], zoom: 11.5 },
];

type MapDesignMode = 'jansetu-paper' | 'osm-classic';

function buildOsmStyle(mode: MapDesignMode): maplibregl.StyleSpecification {
  return {
    version: 8,
    sources: {
      osm: {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '© OpenStreetMap contributors · MapLibre GL',
      },
    },
    layers: [
      {
        id: 'osm-base',
        type: 'raster',
        source: 'osm',
        paint:
          mode === 'jansetu-paper'
            ? {
                'raster-saturation': -0.45,
                'raster-brightness-min': 0.08,
                'raster-contrast': -0.06,
                'raster-hue-rotate': 8,
              }
            : {},
      },
    ],
  };
}

function urgencyColor(urgency: number): string {
  if (urgency >= 75) return '#C9482C'; // Critical - Terracotta Clay
  if (urgency >= 50) return '#D9822B'; // Medium - Warm Amber
  return '#2E5A44'; // Normal - Deep Forest
}

function buildBoundaryGeoJson(wards: MapWard[], clusters: GeoCluster[]) {
  const features: Array<{
    type: 'Feature';
    properties: Record<string, unknown>;
    geometry: { type: 'Polygon'; coordinates: [number, number][][] };
  }> = [];

  const makeHex = (lng: number, lat: number, radiusDeg: number, props: Record<string, unknown>) => {
    const coords: [number, number][] = [];
    for (let i = 0; i <= 6; i++) {
      const angle = (Math.PI / 3) * i;
      coords.push([lng + radiusDeg * Math.cos(angle), lat + radiusDeg * 0.85 * Math.sin(angle)]);
    }
    features.push({
      type: 'Feature',
      properties: props,
      geometry: { type: 'Polygon', coordinates: [coords] },
    });
  };

  wards.forEach((w) => {
    if (w.lat && w.lng) {
      makeHex(w.lng, w.lat, 0.032, {
        name: w.name,
        urgency: w.avg_urgency,
        color: urgencyColor(w.avg_urgency),
      });
    }
  });

  clusters.forEach((c, idx) => {
    if (c.center_lat && c.center_lng) {
      makeHex(c.center_lng, c.center_lat, 0.048, {
        name: `Cluster ${idx + 1}`,
        urgency: c.avg_urgency,
        color: '#C9482C',
      });
    }
  });

  return { type: 'FeatureCollection' as const, features };
}

function buildPointsGeoJson(wards: MapWard[]) {
  return {
    type: 'FeatureCollection' as const,
    features: wards
      .filter((w) => w.lat && w.lng)
      .map((w) => ({
        type: 'Feature' as const,
        properties: {
          id: w.id,
          name: w.name,
          complaint_count: w.complaint_count,
          avg_urgency: w.avg_urgency,
          color: urgencyColor(w.avg_urgency),
          radius: w.avg_urgency >= 75 ? 11 : w.avg_urgency >= 50 ? 9 : 7.5,
        },
        geometry: {
          type: 'Point' as const,
          coordinates: [w.lng, w.lat],
        },
      })),
  };
}

export function HotspotMap({ data, geoClusters = [], loading, error, onRetry }: HotspotMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const isFirstStyleRef = useRef(true);
  const styleReadyRef = useRef(false);
  const wardsRef = useRef<MapWard[]>(data);
  wardsRef.current = data;

  const [selectedCity, setSelectedCity] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [urgencyFilter, setUrgencyFilter] = useState<'ALL' | 'CRITICAL' | 'MEDIUM' | 'LOW'>('ALL');
  const [mapDesign, setMapDesign] = useState<MapDesignMode>('jansetu-paper');
  const [selectedWard, setSelectedWard] = useState<MapWard | null>(null);

  const filteredWards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.filter((w) => {
      if (q) {
        if (!w.name.toLowerCase().includes(q)) return false;
      } else if (selectedCity !== 'ALL') {
        if (!w.name.toLowerCase().includes(selectedCity.toLowerCase())) return false;
      }
      if (urgencyFilter === 'CRITICAL' && w.avg_urgency < 75) return false;
      if (urgencyFilter === 'MEDIUM' && (w.avg_urgency < 50 || w.avg_urgency >= 75)) return false;
      if (urgencyFilter === 'LOW' && w.avg_urgency >= 50) return false;
      return true;
    });
  }, [data, selectedCity, searchQuery, urgencyFilter]);

  const criticalCount = data.filter((w) => w.avg_urgency >= 75).length;

  const syncSourceAndLayers = useCallback(
    (map: maplibregl.Map, wards: MapWard[], clusters: GeoCluster[]) => {
      if (!styleReadyRef.current) return;
      const boundaryGeo = buildBoundaryGeoJson(wards, clusters);
      const pointsGeo = buildPointsGeoJson(wards);

      const boundarySrc = map.getSource('ward-boundaries') as maplibregl.GeoJSONSource | undefined;
      if (boundarySrc) {
        boundarySrc.setData(boundaryGeo);
      } else {
        map.addSource('ward-boundaries', { type: 'geojson', data: boundaryGeo });
        map.addLayer({
          id: 'ward-boundaries-fill',
          type: 'fill',
          source: 'ward-boundaries',
          paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.16 },
        });
        map.addLayer({
          id: 'ward-boundaries-outline',
          type: 'line',
          source: 'ward-boundaries',
          paint: {
            'line-color': ['get', 'color'],
            'line-width': 1.5,
            'line-dasharray': [3, 3],
            'line-opacity': 0.75,
          },
        });
      }

      const pointsSrc = map.getSource('ward-points') as maplibregl.GeoJSONSource | undefined;
      if (pointsSrc) {
        pointsSrc.setData(pointsGeo);
      } else {
        map.addSource('ward-points', { type: 'geojson', data: pointsGeo });
        map.addLayer({
          id: 'ward-points-circle',
          type: 'circle',
          source: 'ward-points',
          paint: {
            'circle-color': ['get', 'color'],
            'circle-radius': ['get', 'radius'],
            'circle-stroke-color': '#FDFBF6',
            'circle-stroke-width': 2.5,
          },
        });
      }
    },
    []
  );

  // Initialize MapLibre GL once
  useEffect(() => {
    if (loading || !mapContainerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: buildOsmStyle(mapDesign),
      center: [78.9629, 22.5937],
      zoom: 4.3,
      pitch: 0,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

    const popup = new maplibregl.Popup({ offset: 12, closeButton: false });
    popupRef.current = popup;

    map.on('mouseenter', 'ward-points-circle', () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', 'ward-points-circle', () => {
      map.getCanvas().style.cursor = '';
    });
    map.on('click', 'ward-points-circle', (e) => {
      const feature = e.features?.[0];
      if (!feature || feature.geometry.type !== 'Point') return;
      const props = feature.properties as { id: number; name: string; complaint_count: number; avg_urgency: number; color: string };
      const coords = feature.geometry.coordinates as [number, number];

      playTick();
      const matched = wardsRef.current.find((w) => w.id === props.id) ?? null;
      if (matched) setSelectedWard(matched);

      popup
        .setLngLat(coords)
        .setHTML(
          `<div style="font-family:Geist,sans-serif;padding:4px 2px;color:#1F2D26">
            <strong style="font-size:13px">${props.name}</strong>
            <div style="font-size:11px;margin-top:4px;color:#586056">
              Issues: <b>${props.complaint_count}</b> · Urgency: <b style="color:${props.color}">${Math.round(props.avg_urgency)}/100</b>
            </div>
          </div>`
        )
        .addTo(map);

      map.flyTo({ center: coords, zoom: 11.8, duration: 850 });
    });

    map.on('load', () => {
      styleReadyRef.current = true;
      syncSourceAndLayers(map, filteredWards, geoClusters);
    });

    mapRef.current = map;

    return () => {
      styleReadyRef.current = false;
      popup.remove();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  // Handle custom map style switching cleanly
  useEffect(() => {
    if (isFirstStyleRef.current) {
      isFirstStyleRef.current = false;
      return;
    }
    const map = mapRef.current;
    if (!map) return;

    styleReadyRef.current = false;
    map.setStyle(buildOsmStyle(mapDesign));
    map.once('style.load', () => {
      styleReadyRef.current = true;
      syncSourceAndLayers(map, filteredWards, geoClusters);
    });
  }, [mapDesign, filteredWards, geoClusters, syncSourceAndLayers]);

  // Sync boundaries & points when filters or data update, and flyTo when searching
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    syncSourceAndLayers(map, filteredWards, geoClusters);

    const q = searchQuery.trim();
    if (q && filteredWards.length > 0) {
      const valid = filteredWards.filter((w) => w.lat && w.lng);
      if (valid.length === 1) {
        map.flyTo({ center: [valid[0].lng, valid[0].lat], zoom: 12, duration: 750 });
      } else if (valid.length > 1) {
        const bounds = new maplibregl.LngLatBounds();
        valid.forEach((w) => bounds.extend([w.lng, w.lat]));
        map.fitBounds(bounds, { padding: 64, maxZoom: 12.2, duration: 750 });
      }
    }
  }, [filteredWards, geoClusters, searchQuery, syncSourceAndLayers]);

  const handleCitySelect = (preset: (typeof CITY_PRESETS)[number]) => {
    playTick();
    setSelectedCity(preset.city);
    setSelectedWard(null);
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: preset.center,
        zoom: preset.zoom,
        duration: 950,
      });
    }
  };

  const handleResetView = () => {
    playTick();
    setSelectedCity('ALL');
    setSearchQuery('');
    setUrgencyFilter('ALL');
    setSelectedWard(null);
    mapRef.current?.flyTo({ center: [78.9629, 22.5937], zoom: 4.3, duration: 900 });
  };

  if (loading) {
    return <Skeleton height={480} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Single Minimalist Cartographic Control Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        {/* Left: Title + Live Telemetry Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="aura-mono" style={{ color: 'var(--aura-ink)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Compass size={15} color="var(--aura-accent)" />
            Ward radar
          </span>
          <span
            className="aura-mono"
            style={{
              background: 'var(--aura-tile)',
              border: '1px solid var(--aura-line)',
              padding: '4px 11px',
              borderRadius: 'var(--radius-pill)',
              color: 'var(--aura-muted)',
              fontSize: '0.74rem',
            }}
          >
            {data.length} Wards · <strong style={{ color: 'var(--aura-accent)' }}>{criticalCount} Critical</strong>
          </span>
        </div>

        {/* Right: Search + City Dropdown + Urgency Dropdown + Style Toggle + Reset */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          {/* Search Input */}
          <div style={{ position: 'relative' }}>
            <Search size={13} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--aura-muted)', pointerEvents: 'none' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ward or city…"
              style={{
                width: 175,
                padding: '6px 28px 6px 30px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--aura-line-strong)',
                background: 'var(--aura-tile)',
                color: 'var(--aura-ink)',
                fontSize: '0.82rem',
                outline: 'none',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--aura-muted)',
                  cursor: 'pointer',
                  padding: 2,
                  display: 'inline-flex',
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* City Select Dropdown */}
          <select
            aria-label="Filter by city"
            value={selectedCity}
            onChange={(e) => {
              const found = CITY_PRESETS.find((c) => c.city === e.target.value);
              if (found) handleCitySelect(found);
            }}
            className="aura-mono"
            style={{
              padding: '7px 12px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--aura-line-strong)',
              background: 'var(--aura-tile)',
              color: 'var(--aura-ink)',
              fontSize: '0.76rem',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            {CITY_PRESETS.map((p) => (
              <option key={p.city} value={p.city}>
                {p.label}
              </option>
            ))}
          </select>

          {/* Urgency Filter Dropdown */}
          <select
            aria-label="Filter by urgency"
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value as 'ALL' | 'CRITICAL' | 'MEDIUM' | 'LOW')}
            className="aura-mono"
            style={{
              padding: '7px 12px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--aura-line-strong)',
              background: 'var(--aura-tile)',
              color: 'var(--aura-ink)',
              fontSize: '0.76rem',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="ALL">All Urgency</option>
            <option value="CRITICAL">Critical (75+)</option>
            <option value="MEDIUM">Medium (50–74)</option>
            <option value="LOW">Normal (&lt;50)</option>
          </select>

          {/* Map Style Segmented Pill */}
          <div style={{ display: 'inline-flex', background: 'var(--aura-tile)', border: '1px solid var(--aura-line)', borderRadius: 'var(--radius-pill)', padding: 3 }}>
            {(
              [
                { id: 'jansetu-paper', label: 'Paper' },
                { id: 'osm-classic', label: 'Roads' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMapDesign(m.id)}
                className="aura-mono"
                style={{
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-pill)',
                  border: 'none',
                  background: mapDesign === m.id ? 'var(--aura-ink)' : 'transparent',
                  color: mapDesign === m.id ? 'var(--aura-paper)' : 'var(--aura-muted)',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset map view"
            title="Reset map view"
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              border: '1px solid var(--aura-line)',
              background: 'var(--aura-tile)',
              color: 'var(--aura-accent)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <Navigation size={13} />
          </button>
        </div>
      </div>

      {/* Offline / Retry Notice */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 14, background: 'var(--aura-blush)', border: '1px solid var(--aura-accent)' }}>
          <span className="aura-mono" style={{ color: 'var(--aura-accent)', fontSize: '0.78rem' }}>
            Live ward feed offline ({error}) — OpenStreetMap cartography active.
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="aura-mono"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 999, border: '1px solid var(--aura-accent)', background: 'var(--aura-tile)', color: 'var(--aura-accent)', cursor: 'pointer', fontSize: '0.74rem' }}
          >
            <RotateCcw size={13} /> Retry
          </button>
        </div>
      )}

      {/* MapLibre GL Canvas */}
      <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', border: '1px solid var(--aura-line-strong)', height: 'clamp(320px, 56vh, 470px)', background: 'var(--aura-oat)' }}>
        <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

        {/* Cartographic Legend Overlay */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            background: 'color-mix(in srgb, var(--aura-paper) 92%, transparent)',
            backdropFilter: 'blur(8px)',
            border: '1px solid var(--aura-line)',
            borderRadius: 14,
            padding: '8px 12px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 12,
            zIndex: 5,
          }}
        >
          {[
            { label: 'Critical (75+)', color: '#C9482C' },
            { label: 'Medium (50–74)', color: '#D9822B' },
            { label: 'Normal (<50)', color: '#2E5A44' },
          ].map((item) => (
            <span key={item.label} className="aura-mono" style={{ fontSize: '0.7rem', display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--aura-ink)' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.color }} />
              {item.label}
            </span>
          ))}
        </div>

        {/* Selected Ward Brief Overlay */}
        {selectedWard && (
          <div
            style={{
              position: 'absolute',
              bottom: 16,
              left: 16,
              width: 'min(320px, calc(100% - 32px))',
              background: 'var(--aura-tile)',
              border: '1.5px solid var(--aura-ink)',
              borderRadius: 18,
              padding: 16,
              boxShadow: 'var(--shadow-aura-lift)',
              zIndex: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span className="aura-mono" style={{ color: 'var(--aura-accent)', fontSize: '0.72rem' }}>
                <MapPin size={13} style={{ display: 'inline', marginRight: 4 }} />
                Ward brief
              </span>
              <button
                type="button"
                onClick={() => setSelectedWard(null)}
                aria-label="Close ward brief"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--aura-muted)' }}
              >
                <X size={15} />
              </button>
            </div>
            <div style={{ fontWeight: 500, fontSize: '1.08rem', marginTop: 6, color: 'var(--aura-ink)' }}>
              {selectedWard.name}
            </div>
            <div className="aura-mono" style={{ marginTop: 10, color: 'var(--aura-muted)', display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
              <span>Complaints: <strong style={{ color: 'var(--aura-ink)' }}>{selectedWard.complaint_count}</strong></span>
              <span>Urgency: <strong style={{ color: urgencyColor(selectedWard.avg_urgency) }}>{Math.round(selectedWard.avg_urgency)}/100</strong></span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
