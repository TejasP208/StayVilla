import { addDays, differenceInCalendarDays, parseISO } from 'date-fns';

export const soulstoneRates = {
  weekday: 15000,
  fridayOrSunday: 18000,
  saturday: 25000,
  december25And26: 25000,
  december31: 70000,
  foodPerGuest: 1200,
};

export function getSoulstoneStartingNightlyRate(weekdayRate: number) {
  return Math.min(weekdayRate, soulstoneRates.fridayOrSunday, soulstoneRates.saturday);
}

const decemberDates = [
  { date: '2026-12-25', rate: soulstoneRates.december25And26, foodIncluded: false },
  { date: '2026-12-26', rate: soulstoneRates.december25And26, foodIncluded: false },
  { date: '2026-12-31', rate: soulstoneRates.december31, foodIncluded: true },
];

export function priceSoulstoneStay(checkIn: Date, checkOut: Date, weekdayRate: number, guests: number, addFood: boolean) {
  const nights = differenceInCalendarDays(checkOut, checkIn);
  if (!Number.isFinite(nights) || nights <= 0) return { staySubtotal: 0, foodIncludedNights: 0, mealTotal: 0 };

  const weeklyRates = [soulstoneRates.fridayOrSunday, weekdayRate, weekdayRate, weekdayRate, weekdayRate, soulstoneRates.fridayOrSunday, soulstoneRates.saturday];
  const wholeWeeks = Math.floor(nights / 7);
  let staySubtotal = wholeWeeks * weeklyRates.reduce((sum, rate) => sum + rate, 0);
  for (let index = 0; index < nights % 7; index++) {
    staySubtotal += weeklyRates[addDays(checkIn, index).getDay()];
  }

  let foodIncludedNights = 0;
  for (const special of decemberDates) {
    const date = parseISO(special.date);
    const offset = differenceInCalendarDays(date, checkIn);
    if (offset < 0 || offset >= nights) continue;
    staySubtotal += special.rate - weeklyRates[date.getDay()];
    if (special.foodIncluded) foodIncludedNights++;
  }

  const mealTotal = addFood && nights > foodIncludedNights ? guests * soulstoneRates.foodPerGuest : 0;
  return { staySubtotal, foodIncludedNights, mealTotal };
}
