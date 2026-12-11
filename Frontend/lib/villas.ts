import { soulstoneRates } from './soulstone-pricing';

export interface Villa {
  id: string;
  name: string;
  location: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  pricePerNight: number | null;
  currency: string;
  rating: string;
  reviewsCount: number;
  image: string;
  galleryImages: string[];
  tag: string;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number | null;
  details: string;
  description: string;
  longDescription?: string;
  amenities: {
    icon: string;
    label: string;
    description: string;
  }[];
  rooms: {
    name: string;
    bedType: string;
    enSuite: boolean;
    features: string;
  }[];
  highlights: string[];
  houseRules: string[];
  approximateLocation?: boolean;
  host?: {
    name: string;
    role: string;
    avatar: string;
    badge: string;
    responseRate: string;
  };
  reviews: {
    id: string;
    author: string;
    avatar: string;
    date: string;
    rating: number;
    comment: string;
    stayType: string;
  }[];
}

export const popularDestinations = ["Lonavala","Alibaug","Karjat","Mahabaleshwar","Kalyan","Panvel"] as const;

export function isMaharashtraVilla(villa: Villa): boolean {
  return /\bmaharashtra\b/i.test(villa.location);
}

const soulstonePhoto = (name: string) => `/villas/soulstone/${name}.webp`;
const soulstoneGallery = [
  'vaulted-bedroom', 'villa-and-pool', 'bedroom-and-hills', 'living-room', 'terrace-at-dusk',
  'pool-hill-view', 'terrace-table-tennis', 'dining-room', 'garden-gazebo', 'green-bedroom',
  'pool-at-dusk', 'bedroom-window', 'kitchen', 'covered-terrace', 'garden-view',
  'bedroom-seating', 'bedroom-armchair', 'terrace-swing', 'living-room-sofas', 'living-room-tv',
  'living-room-armchair', 'tv-and-music-system', 'reading-corner', 'garden-at-dusk', 'pool-at-night',
].map(soulstonePhoto);

export const soulstoneVillaId = 'soulstone-villa';
const soulstoneHighlights = ['Private swimming pool', 'Private garden and terrace', 'Fully equipped kitchen', 'Indoor and outdoor games'];

export const allVillas: Villa[] = [
  {
    id: 'aashray-villa',
    name: 'Aashray Villa',
    location: 'Lonavala, Maharashtra',
    region: 'Lonavala',
    country: 'India',
    latitude: Number.NaN,
    longitude: Number.NaN,
    pricePerNight: 0,
    currency: '₹',
    rating: '',
    reviewsCount: 0,
    image: '/villas/aashray/exterior.webp',
    galleryImages: ['exterior', 'pool', 'living-room', 'bedroom-1', 'bedroom-2', 'bedroom-3', 'bathroom', 'kitchen', 'terrace']
      .map(photo => '/villas/aashray/' + photo + '.webp'),
    tag: 'Private pool villa',
    bedrooms: 4,
    bathrooms: 4,
    maxGuests: 12,
    details: '4 bedrooms · 4 bathrooms · up to 12 guests',
    description: 'Aashray Villa is a private four-bedroom stay in Lonavala for groups of 10 to 12 guests. Spend the day by the pool, then gather on the terrace or in the shared living room.',
    amenities: [
      { icon: 'Waves', label: 'Private swimming pool', description: '18 × 34 ft and 5 ft deep' },
      { icon: 'Wind', label: 'Air conditioning', description: 'All four bedrooms' },
      { icon: 'Tv', label: 'Smart TVs', description: 'In all four bedrooms and the living room' },
      { icon: 'Wifi', label: 'Wi-Fi and portable music system', description: 'Free Wi-Fi' },
      { icon: 'Compass', label: 'Games', description: 'Carrom, chess, badminton, cricket, darts, Uno and cards' },
      { icon: 'Coffee', label: 'Hot water', description: 'Geysers in all four bathrooms' },
      { icon: 'Utensils', label: 'Basic kitchen and BBQ grill', description: 'Kitchen for light food preparation' },
      { icon: 'Car', label: 'Parking', description: 'Space for two to three cars' },
      { icon: 'ShieldCheck', label: 'Caretaker and CCTV', description: 'Caretaker available on site' },
    ],
    rooms: [],
    highlights: [],
    houseRules: [
      'Arrival and departure: Check-in is at 1:30 PM. Check-out is at 11:00 AM.',
      'Booking and cancellation: A 50% advance is required to hold dates and is non-refundable. Relocation is unavailable after confirmation.',
      'Balance, deposit and ID: Pay the remaining balance and a ₹5,000 security deposit at check-in. All guests must show a government-issued ID. PAN cards are not accepted.',
      'Meals and kitchen use: The meal package requires at least eight guests. The kitchen is for light preparation only. Utensil washing costs ₹500 per night if guests do not wash them.',
      'Pool access and safety: Pool hours are 1:30 PM to 11:00 PM. The pool is closed to guests on their check-out day. There is no lifeguard. Adults must supervise children, and food and drinks are prohibited at the pool.',
      'Minors and quiet hours: Guests under 18 must be accompanied by family. Outdoor music must stop by 11:00 PM and indoor music must be kept low.',
      'Power backup and monsoon: Inverter backup is limited to lights and ceiling fans for up to two hours, depending on usage. Tell the caretaker if frogs or insects enter the pool area during monsoon.',
      'Property rules: Keep rooms locked when away. Hazardous or illegal items and illegal activities are prohibited. Commercial filming requires permission and furniture must stay in place.',
      'Guest responsibility and support: Guests are responsible for damage or loss they cause. The caretaker handles arrival, and the manager handles issues during the stay.',
    ],
    host: { name: '', role: '', avatar: '', badge: '', responseRate: '' },
    reviews: [],
  },
  {
    id: soulstoneVillaId,
    name: 'Soulstone Villa',
    location: 'Karjat, Maharashtra',
    region: 'Karjat',
    country: 'India',
    latitude: 18.9102,
    longitude: 73.3235,
    approximateLocation: true,
    pricePerNight: soulstoneRates.weekday,
    currency: '₹',
    rating: '',
    reviewsCount: 0,
    image: soulstoneGallery[0],
    galleryImages: soulstoneGallery,
    tag: 'Luxury 3BHK Private Pool Villa',
    bedrooms: 3,
    bathrooms: 4,
    maxGuests: 10,
    details: '3 AC bedrooms · 4 bathrooms · Private pool',
    description: 'A private pool villa in Karjat for getaways with family and friends.',
    amenities: [
      { icon: 'Waves', label: 'Private swimming pool', description: 'A pool reserved for your group.' },
      { icon: 'Wind', label: 'Air conditioning', description: 'All 3 bedrooms and the living room are air-conditioned.' },
      { icon: 'Bath', label: '4 bathrooms', description: 'Each bathroom has a geyser.' },
      { icon: 'Trees', label: 'Private garden and terrace', description: 'Outdoor spaces for your group to enjoy.' },
      { icon: 'Gamepad2', label: 'Indoor and outdoor games', description: 'Table tennis, cricket, badminton, basketball, carrom, chess and Ludo.' },
      { icon: 'Utensils', label: 'Fully equipped kitchen', description: 'Fridge, microwave, gas stove, water purifier and utensils.' },
      { icon: 'Tv', label: 'Wi-Fi and entertainment', description: 'Wi-Fi, Android TV and a music system.' },
      { icon: 'Users', label: '2 dedicated caretakers', description: 'On-site support during your stay.' },
      { icon: 'Car', label: 'Free private parking', description: 'Private parking is available at the villa.' },
    ],
    houseRules: ['Check-in at 1:00 PM', 'Check-out at 11:00 AM the next day'],
    highlights: soulstoneHighlights,
    rooms: [],
    reviews: [],
  },
];

export const villasStorageKey = 'bookstay-custom-villas-v2';
const sampleVillaIds = new Set([
  'the-royal-pichola', 'villa-sol-de-goa', 'kumarakom-waters-edge',
  'the-himalayan-pine-chalet', 'coorg-mistwood-estate', 'haveli-amer-heritage',
]);

function withSoulstoneDefaults(villa: Villa): Villa {
  if (villa.id !== soulstoneVillaId) return villa;

  const previousLeadPhotos = ['villa-and-pool', 'pool-hill-view', 'vaulted-bedroom', 'living-room', 'green-bedroom'];
  const hasPreviousGallery = villa.image === soulstonePhoto(previousLeadPhotos[0])
    && villa.galleryImages?.length === soulstoneGallery.length
    && previousLeadPhotos.every((name, index) => villa.galleryImages[index] === soulstonePhoto(name))
    && soulstoneGallery.every((photo) => villa.galleryImages.includes(photo));
  const leadPhotos = soulstoneGallery.slice(0, 5);
  const poolCover = soulstonePhoto('pool-hill-view');
  const hasPoolCover = villa.image === poolCover && villa.galleryImages?.[0] === poolCover
    && villa.galleryImages.includes(soulstoneGallery[0]);

  return {
    ...villa,
    pricePerNight: villa.pricePerNight ?? soulstoneRates.weekday,
    maxGuests: villa.maxGuests ?? 10,
    highlights: villa.highlights?.length ? villa.highlights : soulstoneHighlights,
    image: hasPreviousGallery || hasPoolCover ? soulstoneGallery[0] : villa.image,
    galleryImages: hasPreviousGallery
      ? [...leadPhotos, ...villa.galleryImages.filter((photo) => !leadPhotos.includes(photo))]
      : hasPoolCover
        ? villa.galleryImages.map((photo, index) => index === 0 ? soulstoneGallery[0] : photo === soulstoneGallery[0] ? poolCover : photo)
        : villa.galleryImages,
  };
}

export function getStoredVillas(): Villa[] {
  if (typeof window === 'undefined') return allVillas;
  try {
    const current = localStorage.getItem(villasStorageKey);
    if (current) {
      const villas = JSON.parse(current);
      if (Array.isArray(villas)) {
        const currentVillas: Villa[] = villas.filter((villa: Villa) => !sampleVillaIds.has(villa.id)).map(withSoulstoneDefaults);
        return [...allVillas.filter((villa) => !currentVillas.some(({ id }) => id === villa.id)), ...currentVillas];
      }
    }
    const legacy = JSON.parse(localStorage.getItem('bookstay-custom-villas') || 'null');
    if (Array.isArray(legacy)) {
      const custom = legacy.filter((villa: Villa) => !sampleVillaIds.has(villa.id)).map(withSoulstoneDefaults);
      return [...allVillas.filter((villa) => !custom.some(({ id }) => id === villa.id)), ...custom];
    }
  } catch (error) {
    console.error('Error reading custom villas from storage', error);
  }
  return allVillas;
}

export function getVillaById(id: string): Villa | undefined {
  return getStoredVillas().find((villa) => villa.id === id);
}

export function formatINR(val: number): string {
  return val.toLocaleString('en-IN');
}
