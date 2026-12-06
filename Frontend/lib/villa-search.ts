import { addDays, differenceInCalendarDays, format, isValid, parseISO, startOfToday } from 'date-fns';
import { Villa, isMaharashtraVilla } from './villas';

export interface VillaSearch {
  location: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  infants: number;
  rooms: number;
}

export function readVillaSearch(params: { get(name: string): string | null }): VillaSearch {
  const count = (key: string, fallback: number, min: number, max: number) => {
    const raw = params.get(key);
    const value = raw === null ? fallback : Number(raw);
    return Number.isInteger(value) ? Math.min(max, Math.max(min, value)) : fallback;
  };
  return {
    location: (params.get('location') || '').trim(),
    checkIn: params.get('checkIn') || format(addDays(startOfToday(), 14), 'yyyy-MM-dd'),
    checkOut: params.get('checkOut') || format(addDays(startOfToday(), 21), 'yyyy-MM-dd'),
    adults: count('adults', 2, 1, 50), children: count('children', 0, 0, 50),
    infants: count('infants', 0, 0, 10), rooms: count('rooms', 1, 1, 20),
  };
}

export function searchValidation(search: VillaSearch): string | null {
  const start = parseISO(search.checkIn), end = parseISO(search.checkOut);
  if (![search.checkIn, search.checkOut].every((value) => /^\d{4}-\d{2}-\d{2}$/.test(value)) || !isValid(start) || !isValid(end)) return 'Please select valid check-in and check-out dates.';
  if (start < startOfToday()) return 'Please choose a check-in date from today onwards.';
  if (differenceInCalendarDays(end, start) < 1) return 'Check-out must be after check-in.';
  return null;
}

export function searchParams(search: VillaSearch): URLSearchParams {
  return new URLSearchParams(Object.entries(search).map(([key, value]) => [key, String(value)]));
}

export function filterSearchVillas(villas: Villa[], search: VillaSearch): Villa[] {
  const query = search.location.trim().toLocaleLowerCase();
  return villas.filter((villa) => isMaharashtraVilla(villa)
    && (!query || [villa.location, villa.region, villa.name].some((value) => value.toLocaleLowerCase().includes(query)))
    && villa.maxGuests >= search.adults + search.children && villa.bedrooms >= search.rooms);
}
