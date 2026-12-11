'use client';

import { useRef, useState, type FormEvent, type MouseEvent, type ReactElement } from 'react';
import { useRouter } from 'next/navigation';
import { addDays, format, isValid, parseISO } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { readVillaSearch, searchParams, searchValidation, type VillaSearch } from '@/lib/villa-search';

function openDatePicker(event: MouseEvent<HTMLInputElement>) {
  if (event.button !== 0 || typeof event.currentTarget.showPicker !== 'function') return;
  try {
    event.currentTarget.showPicker();
    event.preventDefault();
  } catch {
    // Let the browser handle focus when its calendar cannot be opened here.
  }
}

export function StayDatesDialog({ villaId, villaName, initial, children, defaultOpen = false }: {
  villaId: string;
  villaName: string;
  initial: VillaSearch;
  children: ReactElement;
  defaultOpen?: boolean;
}) {
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const today = format(new Date(), 'yyyy-MM-dd');
  const [open, setOpen] = useState(defaultOpen);
  const [error, setError] = useState('');
  const [checkIn, setCheckIn] = useState(initial.checkIn >= today && isValid(parseISO(initial.checkIn)) ? initial.checkIn : '');
  const [checkOut, setCheckOut] = useState(checkIn && initial.checkOut > checkIn ? initial.checkOut : '');
  const earliestCheckout = checkIn && isValid(parseISO(checkIn)) ? format(addDays(parseISO(checkIn), 1), 'yyyy-MM-dd') : '';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = readVillaSearch(new URLSearchParams(Array.from(new FormData(event.currentTarget), ([key, value]) => [key, String(value)])));
    const message = searchValidation(query);
    if (message) { setError(message); return; }
    setOpen(false);
    router.push('/property/' + encodeURIComponent(villaId) + '?' + searchParams({ ...query, location: initial.location }).toString());
  }

  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild>{children}</DialogTrigger>
    <DialogContent className="stay-dates-dialog" onOpenAutoFocus={event => {
      if (!heading.current) return;
      event.preventDefault();
      heading.current.focus({ preventScroll: true });
    }}>
      <DialogTitle ref={heading} tabIndex={-1} className="stay-dates-heading">Choose your stay dates</DialogTitle>
      <DialogDescription>Enter your dates and guest details to view {villaName}.</DialogDescription>
      <form onSubmit={submit} className="stay-dates-form">
        <label>Check-in<input type="date" onMouseDown={openDatePicker} name="checkIn" min={today} value={checkIn} required onChange={event => {
          const next = event.target.value;
          setCheckIn(next);
          if (!next || checkOut <= next) setCheckOut('');
          setError('');
        }} /></label>
        <label>Check-out<input type="date" onMouseDown={openDatePicker} name="checkOut" min={earliestCheckout} value={checkOut} disabled={!earliestCheckout} required onChange={event => { setCheckOut(event.target.value); setError(''); }} /></label>
        <label>Adults<input type="number" name="adults" min={1} max={50} defaultValue={initial.adults} required /></label>
        <label>Children<input type="number" name="children" min={0} max={50} defaultValue={initial.children} required /></label>
        <label>Infants<input type="number" name="infants" min={0} max={10} defaultValue={initial.infants} required /></label>
        <label>Bedrooms<input type="number" name="rooms" min={1} max={20} defaultValue={initial.rooms} required /></label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="modal-primary-btn"><CalendarDays size={16} aria-hidden="true" /> View stay</button>
      </form>
    </DialogContent>
  </Dialog>;
}
