'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Download,
  FileText,
  MapPin,
  BedDouble,
  Bath,
  Users,
  Star,
  Trash2,
  CheckCircle2,
  CalendarCheck,
} from 'lucide-react';

import { getVillaById, soulstoneVillaId } from '@/lib/villas';
import { getEffectiveVillaById, syncBookingWithEffectiveVilla } from '@/lib/admin-store';
import { supabase } from '@/lib/supabase';
import { BookstayLogo } from '@/components/BookstayLogo';

interface Booking {
  id: string;
  reference: string;
  villaId: string;
  villaName: string;
  villaLocation: string;
  villaImage: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  adults: number;
  children: number;
  rooms: number;
  mealPlan?: 'with-food' | 'without-food';
  mealPrice?: number;
  foodIncludedNights?: number;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  hasGst?: boolean;
  gstNumber?: string;
  companyName?: string;
  totalPrice: number;
  staySubtotal?: number;
  cleaningFee?: number;
  serviceFee?: number;
  paymentPlan?: 'advance' | 'full';
  simulatedAmountPaid?: number;
  simulatedBalanceDue?: number;
  currency: string;
  status: 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt: string;
}

interface VillaDetail {
  id: string;
  name: string;
  description: string;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  rating: string;
  reviewsCount: number;
  pricePerNight: number;
  currency: string;
  image?: string;
}

function formatINR(val: number): string {
  return val.toLocaleString('en-IN');
}

export default function BookingDetailPage() {
  const params = useParams();
  const bookingId = params.id as string;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [villa, setVilla] = useState<VillaDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (bookingId.startsWith('guest-')) {
      let active = true;
      setBooking(null);
      setVilla(null);
      setLoading(true);
      void supabase.from('guest_bookings').select('booking').eq('id', bookingId).maybeSingle().then(({ data }) => {
        if (!active) return;
        if (data) {
          const syncedBooking = syncBookingWithEffectiveVilla(data.booking as Booking);
          setBooking(syncedBooking);
          const matchedVilla = getEffectiveVillaById(syncedBooking.villaId);
          setVilla(matchedVilla && matchedVilla.pricePerNight !== null && matchedVilla.maxGuests !== null
            ? { ...matchedVilla, pricePerNight: matchedVilla.pricePerNight, maxGuests: matchedVilla.maxGuests }
            : null);
        }
        setLoading(false);
      });
      return () => { active = false; };
    }

    const loadBookingData = () => {
      try {
        const storedData = localStorage.getItem(`bookstay-booking-${bookingId}`);
        if (storedData) {
          const parsed = JSON.parse(storedData);
          if (parsed.booking) {
            const syncedBooking = syncBookingWithEffectiveVilla(parsed.booking);
            setBooking(syncedBooking);

            const matchedVilla = getEffectiveVillaById(syncedBooking.villaId) || getVillaById(syncedBooking.villaId);
            if (matchedVilla && matchedVilla.pricePerNight !== null && matchedVilla.maxGuests !== null) {
              setVilla({
                id: matchedVilla.id,
                name: matchedVilla.name,
                description: matchedVilla.description,
                bedrooms: matchedVilla.bedrooms,
                bathrooms: matchedVilla.bathrooms,
                maxGuests: matchedVilla.maxGuests,
                rating: matchedVilla.rating,
                reviewsCount: matchedVilla.reviewsCount,
                pricePerNight: matchedVilla.pricePerNight,
                currency: matchedVilla.currency,
                image: matchedVilla.image,
              });
            } else if (parsed.villa) {
              setVilla(parsed.villa);
            }
          }
        }
      } catch {
        // failed to parse
      }
      setLoading(false);
    };

    loadBookingData();
    window.addEventListener('bookstay-villas-updated', loadBookingData);
    window.addEventListener('bookstay-bookings-updated', loadBookingData);
    window.addEventListener('storage', loadBookingData);

    return () => {
      window.removeEventListener('bookstay-villas-updated', loadBookingData);
      window.removeEventListener('bookstay-bookings-updated', loadBookingData);
      window.removeEventListener('storage', loadBookingData);
    };
  }, [bookingId]);

  const advance = booking?.paymentPlan === 'advance' &&
    typeof booking.simulatedAmountPaid === 'number' &&
    typeof booking.simulatedBalanceDue === 'number'
    ? { paid: booking.simulatedAmountPaid, due: booking.simulatedBalanceDue }
    : null;

  const handleDownloadInvoice = () => {
    if (!booking) return;

    const escape = (value: string) => value.replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character] ?? character);
    const amount = (value: number) => escape(booking.currency + formatINR(value));
    const title = advance ? 'Advance payment summary' : 'Booking invoice';
    const { staySubtotal, cleaningFee, serviceFee } = booking;
    const meals = booking.mealPrice || 0;
    const charges: [string, number][] = typeof staySubtotal === 'number' &&
      typeof cleaningFee === 'number' && typeof serviceFee === 'number' &&
      Math.round((staySubtotal + cleaningFee + serviceFee + meals) * 100) === Math.round(booking.totalPrice * 100)
      ? [['Accommodation', staySubtotal], ['Cleaning fee', cleaningFee], ['Service fee', serviceFee]]
      : [['Stay and fees', booking.totalPrice]];
    if (charges.length > 1 && meals > 0) charges.splice(1, 0, ['Meal plan', meals]);
    if (booking.villaId === soulstoneVillaId && (booking.foodIncludedNights ?? 0) > 0) charges.push(['Food on 31 December (included)', 0]);

    const invoiceHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | ${escape(booking.reference)}</title>
  <style>
    * { box-sizing: border-box; }
    body { max-width: 780px; margin: auto; padding: 36px 24px; color: #182622; font: 14px/1.5 Arial, sans-serif; }
    header { border-bottom: 2px solid #1a4336; padding-bottom: 18px; margin-bottom: 22px; }
    .brand { display: block; width: 100px; height: auto; margin-bottom: 10px; }
    h1 { margin: 4px 0; font-size: 28px; line-height: 1.2; }
    h2 { margin: 0 0 5px; font-size: 17px; }
    p { margin: 0 0 4px; overflow-wrap: anywhere; }
    .muted { color: #46564e; }
    .details { display: flex; flex-wrap: wrap; gap: 20px 40px; margin-bottom: 24px; }
    .details section { flex: 1 1 215px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px 12px; border-bottom: 1px solid #d9e1dc; text-align: left; }
    thead th { background: #edf2ef; }
    .amount { width: 34%; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
    tfoot th { font-weight: 700; }
    .balance { color: #fff; background: #1a4336; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    footer { margin-top: 24px; color: #46564e; font-size: 12px; }
    .invoice-signoff {
      display: grid;
      justify-items: center;
      gap: 6px;
      margin-top: 18px;
      padding: 18px 12px;
      border-top: 1px solid #d9e1dc;
      text-align: center;
      color: #1a4336;
      font-family: Georgia, 'Times New Roman', serif;
    }
    .invoice-signoff strong { font-size: 20px; line-height: 1.25; }
    .invoice-signoff p { margin: 0; font-size: 14px; font-weight: 700; line-height: 1.4; } .invoice-signoff .signoff-brand { font-size: 16px; }
    @page { margin: 16mm; }
    @media print { body { padding: 0; } tr, .details, footer { break-inside: avoid; } }
  </style>
</head>
<body>
  <header>
    <img class="brand" src="${window.location.origin}/bookstay-logo.png" width="1111" height="757" alt="Bookstay" />
    <h1>${title}</h1>
    <p class="muted">Booking ${escape(booking.reference)} · ${escape(booking.createdAt)}</p>
  </header>
  <div class="details">
    <section>
      <h2>Stay details</h2>
      <p>${escape(booking.villaName)}</p>
      <p>${escape(booking.villaLocation)}</p>
      <p>Check-in ${escape(booking.checkIn)} · Check-out ${escape(booking.checkOut)}</p>
      <p>${booking.nights} night(s) · ${booking.guests} guest(s)</p>
    </section>
    ${booking.guestName ? `<section>
      <h2>Billed to</h2>
      <p>${escape(booking.guestName)}</p>
      ${booking.companyName ? `<p>${escape(booking.companyName)}</p>` : ''}
      ${booking.guestEmail ? `<p>${escape(booking.guestEmail)}</p>` : ''}
      ${booking.guestPhone ? `<p>${escape(booking.guestPhone)}</p>` : ''}
    </section>` : ''}
  </div>
  <table>
    <thead><tr><th scope="col">Description</th><th scope="col" class="amount">Amount (INR)</th></tr></thead>
    <tbody>${charges.map(([name, value]) => `<tr><td>${name}</td><td class="amount">${amount(value)}</td></tr>`).join('')}</tbody>
    <tfoot>
      <tr><th scope="row">Booking total</th><td class="amount">${amount(booking.totalPrice)}</td></tr>
      ${advance ? `
        <tr><th scope="row">30% advance (simulated)</th><td class="amount">${amount(advance.paid)}</td></tr>
        <tr class="balance"><th scope="row">Remaining balance</th><td class="amount">${amount(advance.due)}</td></tr>
      ` : ''}
    </tfoot>
  </table>
  <footer>
    <p>Demo booking document. No payment was collected.</p>
    <div class="invoice-signoff">
      <strong>Enjoy your stay!</strong>
      <p>Thank you for choosing <span class="signoff-brand">Bookstay</span>.</p>
    </div>
  </footer>
</body>
</html>`;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(invoiceHTML);
      printWindow.document.close();
      const logo = printWindow.document.querySelector<HTMLImageElement>('.brand');
      const print = () => {
        if (!printWindow.closed) printWindow.print();
      };
      if (!logo || logo.complete) {
        print();
      } else {
        logo.decode().then(print, print);
      }
    }
  };

  if (loading) {
    return (
      <main className="bd-page">
        <div className="bd-page-loading">
          <CalendarCheck size={48} />
          <p>Loading booking details…</p>
        </div>
      </main>
    );
  }

  if (!booking) {
    return (
      <main className="bd-page">
        <div className="bd-page-loading">
          <CalendarCheck size={48} />
          <h2>Booking not found</h2>
          <p>This booking may have expired or the link is invalid.</p>
          <a href="/" className="bd-back-link">
            <ArrowLeft size={16} /> Return to Bookstay
          </a>
        </div>
      </main>
    );
  }

  const isSoulstone = booking.villaId === soulstoneVillaId;
  const staySubtotal = booking.staySubtotal ?? (villa
    ? villa.pricePerNight * booking.nights
    : Math.round((booking.totalPrice - (booking.mealPrice || 0)) / 1.05 - 3500));
  const mealTotal = booking.mealPrice || 0;
  const subtotal = staySubtotal + mealTotal;
  const cleaningFee = booking.cleaningFee ?? 3500;
  const serviceFee = booking.serviceFee ?? Math.round(subtotal * 0.05);

  return (
    <div className="bd-standalone-layout">
      {/* TOP HEADER NAVBAR */}
      <header className="bd-header-nav">
        <div className="bd-header-inner">
          <a href="/" className="bd-header-back-btn">
            <ArrowLeft size={16} /> Back to Bookstay
          </a>
          <a href="/" className="bd-header-brand" aria-label="Bookstay home">
            <BookstayLogo variant="light" height={50} />
          </a>
          <div className="bd-header-meta">
            <span className="bd-header-ref">Ref: <strong>{booking.reference}</strong></span>
          </div>
        </div>
      </header>

      {/* HERO BANNER */}
      <div className="bd-hero-container">
        <div className="bd-hero-card">
          <img src={booking.villaImage} alt={booking.villaName} className="bd-hero-bg-img" />
          <div className="bd-hero-card-overlay" />
          <div className="bd-hero-text-content">
            <div className="bd-status-wrapper">
              <span className={`bd-status-badge status-${booking.status.toLowerCase()}`}>
                {booking.status}
              </span>
            </div>
            <h1 className="bd-hero-title">{booking.villaName}</h1>
            <p className="bd-hero-subtitle">
              <MapPin size={15} /> {booking.villaLocation}
            </p>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT DETAILS */}
      <div className="bd-content-container">
        {/* Booking Reference Bar */}
        <div className="bd-top-bar">
          <div className="bd-ref">
            <FileText size={15} />
            <span>Booking Reference:</span>
            <strong>{booking.reference}</strong>
          </div>
          <button
            type="button"
            className="bd-download-invoice-btn"
            onClick={handleDownloadInvoice}
          >
            <Download size={15} /> {advance ? 'Download Advance Summary (PDF)' : 'Download Invoice (PDF)'}
          </button>
        </div>

        {/* Stay Details Grid */}
        <div className="bd-info-grid">
          <div className="bd-info-card">
            <label>Check-in</label>
            <span>{booking.checkIn}</span>
            <small>From 2:00 PM</small>
          </div>
          <div className="bd-info-card">
            <label>Check-out</label>
            <span>{booking.checkOut}</span>
            <small>Before 11:00 AM</small>
          </div>
          <div className="bd-info-card">
            <label>Duration</label>
            <span>{booking.nights} Nights</span>
            <small>{booking.nights + 1} Days</small>
          </div>
          <div className="bd-info-card">
            <label>Guests &amp; Dining</label>
            <span>
              {booking.adults} Adults{booking.children > 0 ? `, ${booking.children} Children` : ''}
            </span>
            <small>
              {isSoulstone
                ? ((booking.foodIncludedNights ?? 0) > 0 ? 'Food included on 31 December' : mealTotal > 0 ? 'Food added' : 'Villa stay only')
                : booking.mealPlan === 'with-food' ? '🍽️ Gourmet Meals & Chef' : '🏡 Villa Only (No Meals)'}
            </small>
          </div>
        </div>

        {/* Villa Details */}
        {villa && (
          <div className="bd-villa-details">
            <h3>About the Villa</h3>
            <p>{villa.description}</p>
            <div className="bd-villa-features">
              <span><BedDouble size={14} /> {villa.bedrooms} Bedrooms</span>
              <span><Bath size={14} /> {villa.bathrooms} Bathrooms</span>
              <span><Users size={14} /> Up to {villa.maxGuests} Guests</span>
              {villa.rating && <span><Star size={14} fill="currentColor" /> {villa.rating} ({villa.reviewsCount} reviews)</span>}
            </div>
          </div>
        )}

        {/* Price Breakdown */}
        <div className="bd-price-section">
          <h3>Price Breakdown</h3>
          <div className="bd-price-rows">
            <div className="bd-price-row">
              <span>
                {isSoulstone ? `Villa stay (${booking.nights} ${booking.nights === 1 ? 'night' : 'nights'})` : `Villa Stay — ${villa ? villa.currency + formatINR(villa.pricePerNight) : ''} × ${booking.nights} nights`}
              </span>
              <span>{booking.currency}{formatINR(staySubtotal)}</span>
            </div>
            {isSoulstone && (booking.foodIncludedNights ?? 0) > 0 && <div className="bd-price-row"><span>Food on 31 December</span><span>Included</span></div>}
            {isSoulstone && mealTotal > 0 && <div className="bd-price-row"><span>Food add-on</span><span>{booking.currency}{formatINR(mealTotal)}</span></div>}
            {!isSoulstone && (booking.mealPlan === 'with-food' ? (
              <div className="bd-price-row">
                <span>Royal Gourmet Dining &amp; Private Chef Plan</span>
                <span className="text-forest">+{booking.currency}{formatINR(mealTotal)}</span>
              </div>
            ) : (
              <div className="bd-price-row">
                <span>Dining Plan: Villa Only (No Meals)</span>
                <span>₹0</span>
              </div>
            ))}
            {!isSoulstone && <><div className="bd-price-row">
              <span>Cleaning &amp; Maintenance Fee</span>
              <span>{booking.currency}{formatINR(cleaningFee)}</span>
            </div>
            <div className="bd-price-row">
              <span>Bookstay Concierge Fee (5%)</span>
              <span>{booking.currency}{formatINR(serviceFee)}</span>
            </div></>}
            <div className="bd-price-row bd-price-total">
              <span>Total (INR)</span>
              <span>{booking.currency}{formatINR(booking.totalPrice)}</span>
            </div>
            {advance && <>
              <div className="bd-price-row"><span>30% advance paid (simulated)</span><span>{booking.currency}{formatINR(advance.paid)}</span></div>
              <div className="bd-price-row bd-price-total">
                <span>Remaining balance (INR)</span>
                <span>{booking.currency}{formatINR(advance.due)}</span>
              </div>
            </>}
          </div>
        </div>

        {/* Confirmation Notice */}
        {booking.status === 'Confirmed' && (
          <div className="bd-confirmation-notice">
            <CheckCircle2 size={18} />
            <div>
              <strong>Reservation Confirmed</strong>
              <p>Your stay is secured. A booking voucher with concierge contact details has been issued.</p>
            </div>
          </div>
        )}

        {/* WhatsApp Cancellation Disclaimer */}
        {booking.status === 'Confirmed' && (
          <div className="bd-whatsapp-disclaimer-box">
            <span className="bd-whatsapp-icon-badge">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.888 9.885m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.711 1.456h.005c6.554 0 11.89-5.336 11.893-11.893a11.82 11.82 0 00-3.475-8.412z" />
              </svg>
            </span>
            <div className="bd-whatsapp-disclaimer-content">
              <strong>Need to cancel or make adjustments?</strong>
              <p>
                For cancellation and date modifications, please contact our concierge team directly via{' '}
                <a
                  href={`https://wa.me/918755426644?text=${encodeURIComponent(
                    `Hello Bookstay Concierge, I would like to request cancellation for reservation ${booking.reference} (${booking.villaName}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bd-whatsapp-link"
                >
                  WhatsApp
                </a>
                .
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="bd-actions">
          <button
            type="button"
            className="bd-download-btn"
            onClick={handleDownloadInvoice}
          >
            <Download size={16} /> {advance ? 'Download Advance Summary' : 'Download Invoice'}
          </button>
          <a href="/" className="bd-home-btn">
            <ArrowLeft size={16} /> Back to Bookstay
          </a>
        </div>

        {/* Footer */}
        <div className="bd-page-footer">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '6px' }}>
            <BookstayLogo variant="dark" height={52} />
          </div>
          <p className="bd-footer-legal">
            Bookstay Luxury Hospitality Pvt. Ltd. · GSTIN: 27AABCS1234C1Z5
          </p>
        </div>
      </div>
    </div>
  );
}
