import { destinationPhotos } from './destination-photos';
import { Villa, allVillas, popularDestinations, isMaharashtraVilla, isRetiredVilla } from './villas';

export interface DestinationItem {
  name: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  meta: string;
  image: string;
  villasCount: number;
}

export function buildMaharashtraDestinations(villas: Villa[]): DestinationItem[] {
  return popularDestinations.map((name) => {
    const matches = villas.filter((villa) => isMaharashtraVilla(villa) && villa.region === name);
    const villa = matches[0];
    const coordinates: Record<string, [number, number]> = { Lonavala: [18.7546, 73.4062], Alibaug: [18.6414, 72.8722], Karjat: [18.9102, 73.3235], Mahabaleshwar: [17.9307, 73.6477], Kalyan: [19.2403, 73.1305], Panvel: [18.9894, 73.1175] };
    const [latitude, longitude] = villa && Number.isFinite(villa.latitude) && Number.isFinite(villa.longitude) ? [villa.latitude, villa.longitude] : coordinates[name];
    return { name, region: 'Maharashtra', country: 'India', latitude,
      longitude, image: destinationPhotos[name].src, villasCount: matches.length,
      meta: matches.length ? `Maharashtra · ${matches.length} ${matches.length === 1 ? 'stay' : 'stays'}` : 'Maharashtra · Explore destination' };
  });
}

export const initialDestinations: DestinationItem[] = buildMaharashtraDestinations(allVillas);

const VILLAS_STORAGE_KEY = 'bookstay-custom-villas';
const DESTINATIONS_STORAGE_KEY = 'bookstay-custom-destinations';

// Helper to get effective villas
export function getEffectiveVillas(): Villa[] {
  if (typeof window === 'undefined') return allVillas;
  try {
    const custom = localStorage.getItem(VILLAS_STORAGE_KEY);
    if (custom) {
      const parsed = JSON.parse(custom);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const currentVillas: Villa[] = parsed.filter((villa: Villa) => !isRetiredVilla(villa.id)).map((villa: Villa) => {
          const current = allVillas.find((seed) => seed.id === villa.id);
          return current && !isMaharashtraVilla(villa) ? current : villa;
        });
        if (parsed.some((villa: Villa) => isRetiredVilla(villa.id))) {
          const newListings = allVillas.filter(seed => !currentVillas.some(villa => villa.id === seed.id));
          return [...currentVillas, ...newListings];
        }
        return currentVillas;
      }
    }
  } catch (e) {
    console.error('Error reading custom villas from storage', e);
  }
  return allVillas;
}

// Helper to get a single effective villa by ID
export function getEffectiveVillaById(id: string): Villa | undefined {
  const villas = getEffectiveVillas();
  return villas.find((v) => v.id === id);
}

// Helper to sync booking data with effective villa image and details
export function syncBookingWithEffectiveVilla<T extends { villaId: string; villaImage?: string; villaName?: string; villaLocation?: string }>(
  booking: T
): T {
  if (!booking || !booking.villaId) return booking;
  const villa = getEffectiveVillaById(booking.villaId);
  if (villa) {
    return {
      ...booking,
      villaImage: villa.image || booking.villaImage,
      villaName: villa.name || booking.villaName,
      villaLocation: villa.location || booking.villaLocation,
    };
  }
  return booking;
}

// Helper to save effective villas and cascade image/detail updates everywhere (bookings, invoices, pending checkouts)
export function saveEffectiveVillas(villas: Villa[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(VILLAS_STORAGE_KEY, JSON.stringify(villas));

    // 1. Cascade update to all bookings list ('bookstay-bookings')
    const bookingsStr = localStorage.getItem('bookstay-bookings');
    if (bookingsStr) {
      try {
        const bookingsList = JSON.parse(bookingsStr);
        if (Array.isArray(bookingsList)) {
          const updatedBookings = bookingsList.map((b: any) => {
            const matchedVilla = villas.find((v) => v.id === b.villaId || v.name === b.villaName);
            if (matchedVilla) {
              return {
                ...b,
                villaImage: matchedVilla.image || b.villaImage,
                villaName: matchedVilla.name || b.villaName,
                villaLocation: matchedVilla.location || b.villaLocation,
              };
            }
            return b;
          });
          localStorage.setItem('bookstay-bookings', JSON.stringify(updatedBookings));
        }
      } catch (err) {
        console.error('Error updating bookings cache with new villa images', err);
      }
    }

    // 2. Cascade update to individual booking keys ('bookstay-booking-*')
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('bookstay-booking-')) {
        try {
          const itemStr = localStorage.getItem(key);
          if (itemStr) {
            const parsed = JSON.parse(itemStr);
            if (parsed && parsed.booking) {
              const matchedVilla = villas.find(
                (v) => v.id === parsed.booking.villaId || v.name === parsed.booking.villaName
              );
              if (matchedVilla) {
                parsed.booking.villaImage = matchedVilla.image || parsed.booking.villaImage;
                parsed.booking.villaName = matchedVilla.name || parsed.booking.villaName;
                parsed.booking.villaLocation = matchedVilla.location || parsed.booking.villaLocation;
                if (parsed.villa) {
                  parsed.villa.name = matchedVilla.name || parsed.villa.name;
                  parsed.villa.image = matchedVilla.image || parsed.villa.image;
                  parsed.villa.pricePerNight = matchedVilla.pricePerNight || parsed.villa.pricePerNight;
                }
                localStorage.setItem(key, JSON.stringify(parsed));
              }
            }
          }
        } catch (err) {
          console.error(`Error updating ${key} with new villa images`, err);
        }
      }
    }

    // 3. Cascade update to pending checkout if exists
    const pendingStr = localStorage.getItem('bookstay-pending-checkout');
    if (pendingStr) {
      try {
        const pending = JSON.parse(pendingStr);
        if (pending && pending.villaId) {
          const matched = villas.find((v) => v.id === pending.villaId);
          if (matched) {
            pending.villaImage = matched.image || pending.villaImage;
            pending.villaName = matched.name || pending.villaName;
            pending.villaLocation = matched.location || pending.villaLocation;
            localStorage.setItem('bookstay-pending-checkout', JSON.stringify(pending));
          }
        }
      } catch (err) {
        console.error('Error updating pending checkout with new villa images', err);
      }
    }

    window.dispatchEvent(new Event('bookstay-villas-updated'));
    window.dispatchEvent(new Event('bookstay-bookings-updated'));
  } catch (e) {
    console.error('Error saving custom villas to storage', e);
  }
}

// Helper to get effective destinations
export function getEffectiveDestinations(): DestinationItem[] {
  if (typeof window === 'undefined') return initialDestinations;
  try {
    const custom = localStorage.getItem(DESTINATIONS_STORAGE_KEY);
    if (custom) {
      const parsed = JSON.parse(custom);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.some((destination: DestinationItem) => destination.region.includes('Maharashtra'))
          ? parsed.filter((destination: DestinationItem) => destination.region.includes('Maharashtra'))
          : initialDestinations;
      }
    }
  } catch (e) {
    console.error('Error reading custom destinations from storage', e);
  }
  return initialDestinations;
}

// Helper to save effective destinations
export function saveEffectiveDestinations(destinations: DestinationItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DESTINATIONS_STORAGE_KEY, JSON.stringify(destinations));
    window.dispatchEvent(new Event('bookstay-destinations-updated'));
  } catch (e) {
    console.error('Error saving custom destinations to storage', e);
  }
}

