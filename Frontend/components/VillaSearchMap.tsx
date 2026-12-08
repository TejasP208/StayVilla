'use client';

import { useEffect, useRef, useState } from 'react';
import { Mouse, Search } from 'lucide-react';
import { control, divIcon, latLngBounds, layerGroup, map, marker, tileLayer } from 'leaflet';
import type { LatLngBounds, Map as LeafletMap, MaplibreGL } from 'leaflet';
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet';
import { formatINR, type Villa } from '@/lib/villas';
import 'leaflet/dist/leaflet.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import styles from './VillaSearchMap.module.css';

const openStreetMapCredit = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const vectorMapCredit = '<a href="https://openfreemap.org/">OpenFreeMap</a> · &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> · ' + openStreetMapCredit;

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
  const [tilesUnavailable, setTilesUnavailable] = useState(false);

  useEffect(() => {
    if (!container.current) return;
    const leafletMap = map(container.current, { scrollWheelZoom: true, zoomControl: false, minZoom: 2, maxZoom: 19 })
      .setView([19.1, 73.6], 8);
    leafletMap.attributionControl.setPrefix(false);
    control.zoom({ position: 'bottomright' }).addTo(leafletMap);

    let vector: MaplibreGL | undefined;
    let loadTimeout: number | undefined;
    let usingRaster = false;
    let disposed = false;

    const showRaster = () => {
      if (disposed || usingRaster) return;
      usingRaster = true;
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
      const tiles = tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: openStreetMapCredit,
        maxZoom: 19,
      });
      tiles.on('tileload', ({ tile }) => loadedTiles.add(tile));
      tiles.on('tileunload', ({ tile }) => loadedTiles.delete(tile));
      tiles.on('load', () => setTilesUnavailable(loadedTiles.size === 0));
      tiles.addTo(leafletMap);
    };

    try {
      vector = maplibreGL({
        style: 'https://tiles.openfreemap.org/styles/liberty',
        attributionControl: { customAttribution: vectorMapCredit },
        canvasContextAttributes: { powerPreference: 'low-power' },
      });
      vector.addTo(leafletMap);
      const renderer = vector.getMaplibreMap();
      loadTimeout = window.setTimeout(showRaster, 8000);
      renderer.once('load', () => window.clearTimeout(loadTimeout));
      renderer.once('webglcontextlost', showRaster);
    } catch {
      showRaster();
    }

    const observer = new ResizeObserver(() => leafletMap.invalidateSize({ pan: false }));
    observer.observe(container.current);
    setInstance(leafletMap);
    return () => {
      disposed = true;
      window.clearTimeout(loadTimeout);
      observer.disconnect();
      leafletMap.remove();
    };
  }, []);

  useEffect(() => {
    if (!instance) return;
    const points = initialVillas.filter(hasMapLocation).map(({ latitude, longitude }) => ({ lat: latitude, lng: longitude }));
    if (points.length) {
      instance.fitBounds(latLngBounds(points), { padding: [48, 70], maxZoom: 11, animate: false });
    } else {
      instance.setView([19.1, 73.6], 8, { animate: false });
    }
    setAreaChanged(false);
    const handleMove = () => setAreaChanged(true);
    instance.on('moveend', handleMove);
    return () => { instance.off('moveend', handleMove); };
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
          link.href = '/property/' + encodeURIComponent(villa.id) + '?' + propertyQuery;
          link.textContent = villa.name;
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
    {!tilesUnavailable && <div className={styles.zoomHint}><Mouse size={15} aria-hidden="true" /> Scroll to zoom</div>}
    {tilesUnavailable && <p className={styles.notice} role="status">Some map tiles couldn’t load. Search results are still available.</p>}
  </section>;
}
