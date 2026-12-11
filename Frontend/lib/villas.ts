export interface Villa {
  id: string;
  name: string;
  location: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  pricePerNight: number;
  currency: string;
  rating: string;
  reviewsCount: number;
  image: string;
  galleryImages: string[];
  tag: string;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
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
  host: {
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

// Keep existing IDs stable for property links and saved reservations.
export const allVillas: Villa[] = [{
  id: 'aashray-villa',
  name: 'Aashray Villa',
  location: 'Lonavala, Maharashtra',
  region: 'Lonavala',
  country: 'India',
  latitude: Number.NaN,
  longitude: Number.NaN,
  pricePerNight: 0,
  currency: '₹',
  rating: '0',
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
}];

const retiredVillaIds = new Set(['the-royal-pichola', 'villa-sol-de-goa', 'kumarakom-waters-edge', 'the-himalayan-pine-chalet', 'coorg-mistwood-estate', 'haveli-amer-heritage']);

export function isRetiredVilla(id: string): boolean {
  return retiredVillaIds.has(id);
}

export function getVillaById(id: string): Villa | undefined {
  if (isRetiredVilla(id)) return undefined;
  if (typeof window !== 'undefined') {
    try {
      const custom = localStorage.getItem('bookstay-custom-villas');
      if (custom) {
        const parsed: Villa[] = JSON.parse(custom);
        const match = parsed.find((v) => v.id === id && v.id !== 'haveli-amer-heritage');
        if (match) {
          const current = allVillas.find((villa) => villa.id === id);
          return current && !isMaharashtraVilla(match) ? current : match;
        }
      }
    } catch {
      // fallback
    }
  }
  return allVillas.find((v) => v.id === id);
}

export function formatINR(val: number): string {
  return val.toLocaleString('en-IN');
}
