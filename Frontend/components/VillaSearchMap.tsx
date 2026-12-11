'use client';

import { useEffect, useRef, useState } from 'react';
import { Mouse, Search } from 'lucide-react';
import { control, divIcon, imageOverlay, latLngBounds, layerGroup, map, marker, tileLayer } from 'leaflet';
import type { LatLngBounds, Map as LeafletMap, MaplibreGL } from 'leaflet';
import { formatINR, type Villa } from '@/lib/villas';
import { compactMapMedia, mapPreviews } from '@/lib/stay-map-previews';
import 'leaflet/dist/leaflet.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import styles from './VillaSearchMap.module.css';

const openStreetMapCredit = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const vectorMapCredit = '<a href="https://openfreemap.org/">OpenFreeMap</a> · &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> · ' + openStreetMapCredit;
type BasemapStatus = 'loading' | 'ready' | 'unavailable';

function hasMapLocation(villa: Villa) {
  return Number.isFinite(villa.latitude) && Math.abs(villa.latitude) <= 90
    && Number.isFinite(villa.longitude) && Math.abs(villa.longitude) <= 180;
}

interface VillaSearchMapProps {
  initialVillas: Villa[];
  villas: Villa[];
  propertyQuery: string;
  onSearchArea: (bounds: LatLngBounds) => void;
}

export default function VillaSearchMap({ initialVillas, villas, propertyQuery, onSearchArea }: VillaSearchMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const [instance, setInstance] = useState<LeafletMap | null>(null);
  const [areaChanged, setAreaChanged] = useState(false);
  const [basemapStatus, setBasemapStatus] = useState<BasemapStatus>('loading');

  useEffect(() => {
    if (!container.current) return;
    const leafletMap = map(container.current, { scrollWheelZoom: true, zoomControl: false, fadeAnimation: false, minZoom: 2, maxZoom: 19 })
      .setView([19.1, 73.6], 8);
    leafletMap.attributionControl.setPrefix(false);
    control.zoom({ position: 'bottomright' }).addTo(leafletMap);

    const observer = new ResizeObserver(() => leafletMap.invalidateSize({ pan: false }));
    observer.observe(container.current);
    setInstance(leafletMap);
    return () => {
      observer.disconnect();
      leafletMap.remove();
    };
  }, []);

  useEffect(() => {
    if (!instance) return;
    const located = initialVillas.filter(hasMapLocation);
    if (located.length) {
      const size = instance.getSize();
      const bounds = latLngBounds(located.map(({ latitude, longitude }) => [latitude, longitude]));
      instance.fitBounds(bounds, {
        padding: [Math.min(48, size.x * 0.12), Math.min(70, size.y * 0.09)],
        maxZoom: 11,
        animate: false,
      });
    } else {
      instance.setView([19.1, 73.6], 8, { animate: false });
    }

    setAreaChanged(false);
    setBasemapStatus('loading');

    const region = located[0]?.region;
    const localPreview = located.every((stay) => stay.region === region)
      ? mapPreviews.find((preview) => preview.destination === region)
      : undefined;
    const preview = [localPreview, mapPreviews[0]].find((entry) => entry
      && instance.getZoom() <= entry.maxZoom && latLngBounds(entry.bounds).contains(instance.getBounds()));
    let compact = Boolean(preview && window.matchMedia(compactMapMedia).matches
      && latLngBounds(preview.compact.bounds).contains(instance.getBounds()));
    const image = preview && (compact ? preview.compact : preview);
    let previewBounds = image && latLngBounds(image.bounds);
    const previewLayer = image && previewBounds && imageOverlay(image.image, previewBounds, {
      alt: '', pane: 'tilePane', attribution: vectorMapCredit,
    });

    let vector: MaplibreGL | undefined;
    let raster: ReturnType<typeof tileLayer> | undefined;
    let loadTimeout: number | undefined;
    let disposed = false;
    let detailRequested = false;

    const showRaster = () => {
      if (disposed || raster) return;
      window.clearTimeout(loadTimeout);
      if (vector) {
        // WebGL can fail after the adapter inserts its container, before it creates a renderer.
        if (!vector.getMaplibreMap()) {
          const layer = vector;
          layer.onRemove = () => { layer.getContainer()?.remove(); return layer; };
        }
        vector.remove();
      }

      const loadedTiles = new Set<HTMLElement>();
      const tiles = raster = tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: openStreetMapCredit,
        maxZoom: 19,
      });
      tiles.on('tileloadstart', ({ tile }) => { tile.style.visibility = 'hidden'; });
      tiles.on('tileload', ({ tile }) => loadedTiles.add(tile));
      tiles.on('tileunload', ({ tile }) => loadedTiles.delete(tile));
      tiles.on('load', () => {
        loadedTiles.forEach((tile) => { tile.style.visibility = ''; });
        setBasemapStatus(loadedTiles.size ? 'ready' : 'unavailable');
      });
      tiles.addTo(instance);
    };

    const requestDetail = async () => {
      if (detailRequested || disposed) return;
      detailRequested = true;
      setBasemapStatus('loading');
      loadTimeout = window.setTimeout(showRaster, 7000);

      try {
        const { maplibreGL } = await import('@maplibre/maplibre-gl-leaflet');
        if (disposed || raster) return;
        vector = maplibreGL({
          style: 'https://tiles.openfreemap.org/styles/liberty',
          attributionControl: { customAttribution: vectorMapCredit },
          canvasContextAttributes: { powerPreference: 'low-power' },
          fadeDuration: 0,
        });
        vector.addTo(instance);
        const detailContainer = vector.getContainer();
        detailContainer.style.visibility = 'hidden';
        const renderer = vector.getMaplibreMap();
        renderer.once('idle', () => {
          window.clearTimeout(loadTimeout);
          detailContainer.style.visibility = '';
          previewLayer?.remove();
          setBasemapStatus('ready');
        });
        renderer.once('webglcontextlost', showRaster);
      } catch {
        showRaster();
      }
    };

    if (previewLayer && preview) {
      previewLayer.once('load', () => {
        if (!detailRequested) setBasemapStatus('ready');
      });
      previewLayer.on('error', () => {
        if (disposed) return;
        if (!compact) { void requestDetail(); return; }
        compact = false;
        previewBounds = latLngBounds(preview.bounds);
        previewLayer.setBounds(previewBounds).setUrl(preview.image);
      });
      previewLayer.addTo(instance).getElement()?.setAttribute('fetchpriority', 'high');
    } else {
      void requestDetail();
    }

    const handleMove = () => {
      setAreaChanged(true);
      if (!preview || !previewBounds?.contains(instance.getBounds()) || instance.getZoom() > preview.maxZoom) {
        void requestDetail();
      }
    };
    instance.on('moveend', handleMove);

    return () => {
      disposed = true;
      window.clearTimeout(loadTimeout);
      instance.off('moveend', handleMove);
      previewLayer?.remove();
      raster?.remove();
      vector?.remove();
    };
  }, [instance, initialVillas]);

  useEffect(() => {
    if (!instance) return;
    const pins = layerGroup().addTo(instance);
    const locatedVillas = villas.filter(hasMapLocation);
    const renderPins = () => {
      pins.clearLayers();
      const groups: { anchor: Villa; x: number; y: number; stays: Villa[] }[] = [];
      for (const villa of locatedVillas) {
        const { x, y } = instance.project([villa.latitude, villa.longitude]);
        // Leave room for the widest price label and a gap between pins.
        const nearby = groups.find((group) => Math.abs(group.x - x) < 125 && Math.abs(group.y - y) < 58);
        if (nearby) nearby.stays.push(villa);
        else groups.push({ anchor: villa, x, y, stays: [villa] });
      }
      for (const { anchor, stays: group } of groups) {
        const staysByPrice = [...group].sort((a, b) => a.pricePerNight - b.pricePerNight);
        const [lowest] = staysByPrice;
        const price = lowest.currency + formatINR(lowest.pricePerNight);
        const groupCount = group.length + ' stays';
        const label = document.createElement('span');
        label.className = styles.pin;
        label.textContent = group.length === 1 ? price : 'From ' + price;
        const popup = document.createElement('div');
        if (group.length > 1) {
          const count = document.createElement('span');
          count.className = styles.pinCount;
          count.textContent = groupCount;
          label.prepend(count);
          const heading = document.createElement('strong');
          heading.className = styles.popupHeading;
          heading.textContent = groupCount + ' in this group';
          popup.append(heading);
        }
        const stays = document.createElement('ul');
        stays.className = styles.popup;
        for (const villa of staysByPrice) {
          const item = document.createElement('li');
          const link = document.createElement('a');
          link.href = propertyQuery
            ? '/property/' + encodeURIComponent(villa.id) + '?' + propertyQuery
            : '/property/' + encodeURIComponent(villa.id);
          link.textContent = propertyQuery ? villa.name : 'Choose dates for ' + villa.name;
          const rate = document.createElement('span');
          rate.textContent = villa.currency + formatINR(villa.pricePerNight) + ' / night';
          item.append(link, rate);
          stays.append(item);
        }
        popup.append(stays);
        marker([anchor.latitude, anchor.longitude], {
          icon: divIcon({ className: styles.marker, html: label, iconSize: [0, 0] }),
          riseOnHover: true,
          title: group.length === 1 ? lowest.name + ', ' + price + ' per night' : group.length + ' stays from ' + price + ' per night',
        }).bindPopup(popup, { maxHeight: 220 }).addTo(pins);
      }
    };
    renderPins();
    instance.on('zoomend', renderPins);
    return () => {
      instance.off('zoomend', renderPins);
      pins.remove();
    };
  }, [instance, villas, propertyQuery]);

  return <section className={styles.map} aria-label="Map of search results">
    <div className={styles.canvas} ref={container} />
    {areaChanged && <button type="button" className={styles.areaButton} onClick={() => {
      if (!instance) return;
      onSearchArea(instance.getBounds());
      setAreaChanged(false);
    }}><Search size={16} /> Search this area</button>}
    {basemapStatus === 'ready' && <div className={styles.zoomHint}><Mouse size={15} aria-hidden="true" /> Scroll to zoom</div>}
    {basemapStatus === 'loading' && <p className={styles.notice} role="status">Loading map details…</p>}
    {basemapStatus === 'unavailable' && <p className={styles.notice} role="status">Map details couldn’t load. Search results are still available.</p>}
  </section>;
}
