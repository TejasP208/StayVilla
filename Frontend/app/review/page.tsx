'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, Star } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { BookstayLogo } from '@/components/BookstayLogo';

type ReviewBooking = {
  id: string;
  villaId: string;
  villaName: string;
  checkOut: string;
  guestPhone?: string;
  status: string;
};

type Review = { bookingId: string; villaId: string; stars: number; text: string };
const reviewKey = 'bookstay-guest-reviews';

function normalizePhone(value: string) {
  return value.replace(/[^0-9]/g, '').replace(/^(?:0091|91|0)(?=[0-9]{10}$)/, '');
}

function readList<T>(key: string): T[] {
  const data = JSON.parse(localStorage.getItem(key) ?? '[]');
  return Array.isArray(data) ? data : [];
}

export default function ReviewPage() {
  const [phone, setPhone] = useState('');
  const [bookings, setBookings] = useState<ReviewBooking[]>([]);
  const [bookingId, setBookingId] = useState('');
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState('');
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(false);

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const number = normalizePhone(phone);
    setMessage('');
    if (number.length < 10 || number.length > 15) {
      setMessage('Enter the phone number you used at checkout.');
      return;
    }
    try {
      const { data } = await supabase.from('guest_bookings').select('booking');
      const cloudBookings = (data ?? []).map(row => row.booking as ReviewBooking);
      const matches = [...cloudBookings, ...readList<ReviewBooking>('bookstay-bookings')].filter(booking =>
        (booking.status === 'Confirmed' || booking.status === 'Completed') &&
        typeof booking.guestPhone === 'string' && normalizePhone(booking.guestPhone) === number
      );
      setBookings(matches);
      if (!matches.length) setMessage('No bookings with that number were found in this browser.');
    } catch {
      setMessage('Bookings could not be loaded. Please try again.');
    }
  }

  function selectBooking(id: string) {
    setBookingId(id);
    setMessage('');
    setStars(0);
    setReview('');
    try {
      const previous = readList<Review>(reviewKey).find(item => item.bookingId === id);
      if (previous) { setStars(previous.stars); setReview(previous.text); }
    } catch {
      setMessage('Your previous review could not be loaded.');
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const booking = bookings.find(item => item.id === bookingId);
    if (!booking || stars < 1 || stars > 5 || !review.trim()) {
      setMessage('Choose a booked villa, give it a star rating, and write your review.');
      return;
    }
    try {
      const reviews = readList<Review>(reviewKey).filter(item => item.bookingId !== booking.id);
      reviews.push({ bookingId: booking.id, villaId: booking.villaId, stars, text: review.trim() });
      localStorage.setItem(reviewKey, JSON.stringify(reviews));
      setSaved(true);
    } catch {
      setMessage('Your review could not be saved. Please try again.');
    }
  }

  return <main className="section-pad guest-review">
    <Link href="/" className="text-link"><ArrowLeft size={16} /> Home</Link>
    <div className="guest-review-card">
      <BookstayLogo />
      <h1>Give your review</h1>
      {saved ? <p role="status">Thank you. Your review was saved on this device.</p> : <>
        {bookings.length === 0 ? <form onSubmit={lookup}>
          <label htmlFor="review-phone">Phone number used at checkout</label>
          <input id="review-phone" type="tel" autoComplete="tel" value={phone} onChange={event => setPhone(event.target.value)} required />
          <button className="guest-review-submit" type="submit">Find my bookings</button>
        </form> : <form onSubmit={submit}>
          <label htmlFor="review-booking">Choose a booked villa</label>
          <select id="review-booking" value={bookingId} onChange={event => selectBooking(event.target.value)} required>
            <option value="">Select a booking</option>
            {bookings.map(item => <option value={item.id} key={item.id}>{item.villaName} · {item.checkOut}</option>)}
          </select>
          {bookingId && <>
            <fieldset><legend>Star rating</legend>
              <div className="guest-review-stars">{[1, 2, 3, 4, 5].map(value => <label key={value}>
                <input className="sr-only" type="radio" name="rating" aria-label={value + (value === 1 ? ' star' : ' stars')} checked={stars === value} onChange={() => setStars(value)} required />
                <Star aria-hidden="true" size={24} fill={stars >= value ? 'currentColor' : 'none'} />
              </label>)}</div>
            </fieldset>
            <label htmlFor="review-text">Your review</label>
            <textarea id="review-text" rows={5} maxLength={2000} value={review} onChange={event => setReview(event.target.value)} required />
            <button className="guest-review-submit" type="submit">Save review</button>
          </>}
          <button type="button" className="text-link" onClick={() => { setBookings([]); selectBooking(''); }}>Use another number</button>
        </form>}
        {message && <p role="status">{message}</p>}
      </>}
    </div>
  </main>;
}
