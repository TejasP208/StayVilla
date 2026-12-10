import type { Map as MapLibreMap } from 'maplibre-gl';

const parkLayers = new Set(['park', 'protected_area', 'grass', 'wood', 'forest', 'landcover']);

export function styleStayMap(map: MapLibreMap) {
  for (const layer of map.getStyle().layers) {
    if (layer.type === 'background') {
      map.setPaintProperty(layer.id, 'background-color', '#f7f3e9');
      continue;
    }
    if (!('source-layer' in layer) || !layer['source-layer']) continue;
    const source = layer['source-layer'];

    if (layer.type === 'fill' && (parkLayers.has(source) || /^landuse[_ -](park|forest|grass)/i.test(layer.id))) {
      map.setPaintProperty(layer.id, 'fill-color', /wood|forest/i.test(`${source} ${layer.id}`) ? '#ccdfbf' : '#dce9cf');
    }
    if (layer.type === 'fill' && (source === 'water' || source === 'ocean')) {
      map.setPaintProperty(layer.id, 'fill-color', '#c8e2e4');
    }
    if (layer.type === 'hillshade') {
      map.setPaintProperty(layer.id, 'hillshade-shadow-color', '#73836a');
      map.setPaintProperty(layer.id, 'hillshade-exaggeration', 0.22);
    }
  }
}
