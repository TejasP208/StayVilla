import type { LatLngBoundsLiteral } from 'leaflet';

type MapImage = { image: string; bounds: LatLngBoundsLiteral };
type MapPreview = MapImage & { destination: string; maxZoom: number; compact: MapImage };

export const compactMapMedia = '(max-width: 520px)';

// Geographic bounds of the pre-rendered OpenFreeMap views, in southwest/northeast order.
export const mapPreviews: MapPreview[] = [
  {
    destination: 'Maharashtra',
    image: '/maps/maharashtra.webp',
    bounds: [[16.759468, 70.482611], [20.934555, 76.477389]],
    maxZoom: 9,
    compact: {
      image: '/maps/maharashtra-compact.avif',
      bounds: [[17.012357, 70.994078], [20.687513, 75.965922]],
    },
  },
  {
    destination: 'Lonavala',
    image: '/maps/lonavala.webp',
    bounds: [[18.409651, 72.911815], [19.098846, 73.900585]],
    maxZoom: 11,
    compact: {
      image: '/maps/lonavala-compact.avif',
      bounds: [[18.591975, 73.186473], [18.917068, 73.625927]],
    },
  },
  {
    destination: 'Alibaug',
    image: '/maps/alibaug.webp',
    bounds: [[18.296222, 72.377815], [18.985878, 73.366585]],
    maxZoom: 11,
    compact: {
      image: '/maps/alibaug-compact.avif',
      bounds: [[18.478667, 72.652473], [18.803978, 73.091927]],
    },
  },
  {
    destination: 'Karjat',
    image: '/maps/karjat.webp',
    bounds: [[18.565567, 72.833915], [19.254124, 73.822685]],
    maxZoom: 11,
    compact: {
      image: '/maps/karjat-compact.avif',
      bounds: [[18.747725, 73.108573], [19.072517, 73.548027]],
    },
  },
  {
    destination: 'Mahabaleshwar',
    image: '/maps/mahabaleshwar.webp',
    bounds: [[17.584117, 73.153315], [18.276606, 74.142085]],
    maxZoom: 11,
    compact: {
      image: '/maps/mahabaleshwar-compact.avif',
      bounds: [[17.767301, 73.427973], [18.093948, 73.867427]],
    },
  },
  {
    destination: 'Igatpuri',
    image: '/maps/igatpuri.webp',
    bounds: [[19.353706, 73.068815], [20.038961, 74.057585]],
    maxZoom: 11,
    compact: {
      image: '/maps/igatpuri-compact.avif',
      bounds: [[19.535001, 73.343473], [19.858236, 73.782927]],
    },
  },
];
