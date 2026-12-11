'use client';

import { useEffect, useRef, useState } from 'react';
import { Info, Mouse, Search } from 'lucide-react';
import { control, divIcon, DomUtil, imageOverlay, latLngBounds, layerGroup, map, marker, tileLayer, Util } from 'leaflet';
import type { LatLngBounds, Map as LeafletMap, MaplibreGL } from 'leaflet';
import { getSoulstoneStartingNightlyRate } from '@/lib/soulstone-pricing';
import { formatINR, soulstoneVillaId, type Villa } from '@/lib/villas';
import { compactMapMedia, mapPreviews } from '@/lib/stay-map-previews';
import 'leaflet/dist/leaflet.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import styles from './VillaSearchMap.module.css';

const mapTilerKey = process.env.NEXT_PUBLIC_MAPTILER_KEY?.trim();
const vectorStyle = mapTilerKey
  ? `https://api.maptiler.com/maps/outdoor-v4/style.json?key=${encodeURIComponent(mapTilerKey)}`
  : 'https://tiles.openfreemap.org/styles/liberty';
type BasemapStatus = 'loading' | 'ready' | 'unavailable';
type BasemapSource = 'preview' | 'vector' | 'raster';
type VectorLayerInternals = MaplibreGL & {
  _map: LeafletMap | null;
  _resizeContainer(): void;
  _zoomEnd(): void;
};

function hasMapLocation(villa: Villa) {
  return Number.isFinite(villa.latitude) && Math.abs(villa.latitude) <= 90
    && Number.isFinite(villa.longitude) && Math.abs(villa.longitude) <= 180;
}

function getMapRate(villa: Villa) {
  if (villa.pricePerNight === null || villa.id !== soulstoneVillaId) return villa.pricePerNight;
  return getSoulstoneStartingNightlyRate(villa.pricePerNight);
}

interface VillaSearchMapProps {
  initialVillas: Villa[];
  villas: Villa[];
  propertyQuery: string;
  onSearchArea: (bounds: LatLngBounds) => void;
}

export default function VillaSearchMap({ initialVillas, villas, propertyQuery, onSearchArea }: VillaSearchMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const attributionHost = useRef<HTMLDivElement>(null);
  const [instance, setInstance] = useState<LeafletMap | null>(null);
  const [areaChanged, setAreaChanged] = useState(false);
  const [basemapStatus, setBasemapStatus] = useState<BasemapStatus>('loading');
  const [basemapSource, setBasemapSource] = useState<BasemapSource | null>(null);

  useEffect(() => {
    if (!container.current) return;
    const leafletMap = map(container.current, { scrollWheelZoom: true, zoomControl: false, attributionControl: false, fadeAnimation: false, minZoom: 2, maxZoom: 19 })
      .setView([19.1, 73.6], 8);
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
    setBasemapSource(null);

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
      alt: '', pane: 'tilePane', className: styles.preview,
    });

    let vector: MaplibreGL | undefined;
    let raster: ReturnType<typeof tileLayer> | undefined;
    let loadTimeout: number | undefined;
    let disposed = false;
    let previewVisible = false;
    let vectorUnavailable = false;

    const previewCoversView = () => Boolean(preview && previewVisible && previewBounds?.contains(instance.getBounds())
      && instance.getZoom() <= preview.maxZoom);

    const showRaster = () => {
      if (disposed || raster) return;
      window.clearTimeout(loadTimeout);
      loadTimeout = undefined;
      vectorUnavailable = true;
      if (vector) {
        // WebGL can fail after the adapter inserts its container, before it creates a renderer.
        if (!vector.getMaplibreMap()) {
          const layer = vector;
          layer.onRemove = () => { layer.getContainer()?.remove(); return layer; };
        }
        vector.remove();
        vector = undefined;
      }
      if (previewCoversView()) {
        setBasemapStatus('ready');
        return;
      }

      setBasemapStatus('loading');
      setBasemapSource(previewVisible ? 'preview' : null);
      const loadedTiles = new Set<HTMLElement>();
      const tiles = raster = tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      });
      tiles.on('tileloadstart', ({ tile }) => { tile.style.visibility = 'hidden'; });
      tiles.on('tileload', ({ tile }) => loadedTiles.add(tile));
      tiles.on('tileunload', ({ tile }) => loadedTiles.delete(tile));
      tiles.on('load', () => {
        loadedTiles.forEach((tile) => { tile.style.visibility = ''; });
        if (loadedTiles.size) {
          previewLayer?.remove();
          previewVisible = false;
          setBasemapSource('raster');
        }
        setBasemapStatus(loadedTiles.size || previewCoversView() ? 'ready' : 'unavailable');
      });
      tiles.addTo(instance);
    };

    const requestDetail = async () => {
      loadTimeout = window.setTimeout(showRaster, 7000);

      try {
        const [{ MaplibreGL: VectorLayer }, { AttributionControl }, { styleStayMap }] = await Promise.all([
          import('@maplibre/maplibre-gl-leaflet'), import('maplibre-gl'), import('@/lib/stay-map-style'),
        ]);
        if (disposed || vectorUnavailable) return;
        const SafeVectorLayer: typeof VectorLayer = VectorLayer.extend({
          // The adapter queues this handler after resize or zoom, even if the layer is removed before the next frame.
          _transitionEnd(this: VectorLayerInternals) {
            Util.requestAnimFrame(() => {
              const leafletMap = this._map;
              const renderer = this.getMaplibreMap();
              if (!leafletMap || !renderer) return;
              const zoom = leafletMap.getZoom();
              const center = leafletMap.getCenter();
              const offset = leafletMap.latLngToContainerPoint(leafletMap.getBounds().getNorthWest());
              this._resizeContainer();
              DomUtil.setTransform(renderer.getCanvas(), offset, 1);
              renderer.once('moveend', () => {
                if (this._map && this.getMaplibreMap() === renderer) this._zoomEnd();
              });
              renderer.jumpTo({ center, zoom: zoom - 1 });
            });
          },
        });
        const layer = vector = new SafeVectorLayer({
          style: vectorStyle,
          attributionControl: false,
          canvasContextAttributes: { powerPreference: 'low-power' },
          fadeDuration: 0,
        });
        layer.addTo(instance);
        const detailContainer = layer.getContainer();
        detailContainer.style.visibility = 'hidden';
        const renderer = layer.getMaplibreMap();
        renderer.on('error', () => {
          if (!renderer.getStyle() && (!previewLayer || previewVisible)) showRaster();
        });
        renderer.once('load', () => {
          styleStayMap(renderer);
          renderer.addControl(new AttributionControl({ compact: true }), 'bottom-right');
          renderer.once('idle', () => {
            if (disposed || vector !== layer) return;
            const attribution = detailContainer.querySelector('.maplibregl-ctrl-attrib');
            if (attribution) {
              // Keep the control fixed while Leaflet moves the padded vector layer.
              attribution.classList.remove('maplibregl-compact-show');
              attribution.removeAttribute('open');
              attributionHost.current?.append(attribution);
            }
            window.clearTimeout(loadTimeout);
            loadTimeout = undefined;
            detailContainer.style.visibility = '';
            previewLayer?.remove();
            previewVisible = false;
            setBasemapSource('vector');
            setBasemapStatus('ready');
          });
        });
        renderer.once('webglcontextlost', showRaster);
      } catch {
        showRaster();
      }
    };

    if (previewLayer && preview) {
      previewLayer.once('load', () => {
        previewVisible = true;
        setBasemapSource('preview');
        if (previewCoversView()) setBasemapStatus('ready');
      });
      previewLayer.on('error', () => {
        if (disposed) return;
        if (!compact) return;
        compact = false;
        previewBounds = latLngBounds(preview.bounds);
        previewLayer.setBounds(previewBounds).setUrl(preview.image);
      });
      previewLayer.addTo(instance).getElement()?.setAttribute('fetchpriority', 'high');
    }
    void requestDetail();

    const handleMove = () => {
      setAreaChanged(true);
      if (vectorUnavailable && !previewCoversView()) showRaster();
      if (!raster && loadTimeout !== undefined) setBasemapStatus(previewCoversView() ? 'ready' : 'loading');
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
        const staysByPrice = group.map((villa) => ({ villa, nightlyRate: getMapRate(villa) }))
          .sort((a, b) => (a.nightlyRate ?? Infinity) - (b.nightlyRate ?? Infinity));
        const [lowest] = staysByPrice;
        const price = lowest.nightlyRate === null ? null : lowest.villa.currency + formatINR(lowest.nightlyRate);
        const startingPrice = group.length > 1 || lowest.villa.id === soulstoneVillaId;
        const priceLabel = price && (startingPrice ? 'From ' + price : price);
        const groupCount = group.length + ' stays';
        const label = document.createElement('span');
        label.className = styles.pin;
        label.textContent = priceLabel ?? (group.length === 1 ? lowest.villa.name : groupCount);
        const popup = document.createElement('div');
        if (group.length > 1) {
          const count = document.createElement('span');
          count.className = styles.pinCount;
          count.textContent = groupCount;
          if (price) label.prepend(count);
          const heading = document.createElement('strong');
          heading.className = styles.popupHeading;
          heading.textContent = groupCount + ' in this group';
          popup.append(heading);
        }
        const stays = document.createElement('ul');
        stays.className = styles.popup;
        for (const { villa, nightlyRate } of staysByPrice) {
          const item = document.createElement('li');
          const link = document.createElement('a');
          link.href = propertyQuery
            ? '/property/' + encodeURIComponent(villa.id) + '?' + propertyQuery
            : '/property/' + encodeURIComponent(villa.id);
          link.textContent = propertyQuery ? villa.name : 'Choose dates for ' + villa.name;
          const rate = document.createElement('span');
          rate.textContent = nightlyRate === null ? 'Rates coming soon'
            : (villa.id === soulstoneVillaId ? 'From ' : '') + villa.currency + formatINR(nightlyRate) + ' / night';
          if (villa.approximateLocation) rate.textContent += ' · Approximate location';
          item.append(link, rate);
          stays.append(item);
        }
        popup.append(stays);
        marker([anchor.latitude, anchor.longitude], {
          icon: divIcon({ className: styles.marker, html: label, iconSize: [0, 0] }),
          riseOnHover: true,
          title: group.length === 1
            ? lowest.villa.name + (priceLabel ? ', ' + priceLabel + ' per night' : '') + (lowest.villa.approximateLocation ? ' (approximate location)' : '')
            : groupCount + (priceLabel ? ', ' + priceLabel + ' per night' : ''),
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
    <div className={styles.attribution}>
      <div ref={attributionHost} />
      {(basemapSource === 'preview' || basemapSource === 'raster') && <details className={styles.imageAttribution}>
        <summary aria-label="Map attribution"><Info size={16} aria-hidden="true" /></summary>
        <div>
          {basemapSource === 'preview' && <><a href="https://openfreemap.org/">OpenFreeMap</a> · © <a href="https://openmaptiles.org/">OpenMapTiles</a> · </>}
          © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>
        </div>
      </details>}
    </div>
    {basemapSource === 'vector' && mapTilerKey && <a className={styles.providerLogo} href="https://www.maptiler.com/">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="https://api.maptiler.com/resources/logo.svg" alt="MapTiler" width={72} />
    </a>}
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
