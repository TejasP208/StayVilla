'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  User,
  Mail,
  Phone,
  Calendar,
  Users,
  Utensils,
  Coffee,
  CheckCircle2,
  CreditCard,
  MapPin,
  Star,
  Check,
} from 'lucide-react';
import { allVillas, formatINR, Villa, getVillaById } from '@/lib/villas';
import { getEffectiveVillaById } from '@/lib/admin-store';
import { BookstayLogo } from '@/components/BookstayLogo';

interface PendingCheckout {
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
  mealPlan: 'with-food' | 'without-food';
  mealPrice: number;
  staySubtotal: number;
  cleaningFee: number;
  serviceFee: number;
  totalPrice: number;
  currency: string;
  pricePerNight: number;
}

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const villaId = params.id as string;

  const [villa, setVilla] = useState<Villa | null>(null);
  const [checkoutData, setCheckoutData] = useState<PendingCheckout | null>(null);
  const [loading, setLoading] = useState(true);

  // Form Fields
  const [firstName, setFirstName] = useState('Aarav');
  const [lastName, setLastName] = useState('Mehta');
  const [email, setEmail] = useState('aarav.mehta@bookstay.in');
  const [phone, setPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  // Payment Processing State
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);
  const [paymentPlan, setPaymentPlan] = useState<'advance' | 'full' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    const updateVillaData = () => {
      const foundVilla = getEffectiveVillaById(villaId) || getVillaById(villaId) || allVillas.find((v) => v.id === villaId) || allVillas[0];
      setVilla(foundVilla);
    };

    updateVillaData();
    window.addEventListener('bookstay-villas-updated', updateVillaData);

    // Try loading pending checkout data
    try {
      const stored = localStorage.getItem('bookstay-pending-checkout');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.villaId === villaId || !villaId) {
          setCheckoutData(parsed);
        }
      }

      // Pre-fill user profile if logged in
      const userProfileStr = localStorage.getItem('bookstay-user');
      if (userProfileStr) {
        const profile = JSON.parse(userProfileStr);
        if (profile.name) {
          const parts = profile.name.split(' ');
          setFirstName(parts[0] || 'Aarav');
          setLastName(parts.slice(1).join(' ') || 'Mehta');
        }
        if (profile.email) setEmail(profile.email);
      }
    } catch {
      // ignore
    }

    setLoading(false);

    return () => {
      window.removeEventListener('bookstay-villas-updated', updateVillaData);
    };
  }, [villaId]);

  // Fallback defaults if page refreshed directly
  const bookingNights = checkoutData?.nights || 7;
  const bookingGuests = checkoutData?.guests || 4;
  const bookingAdults = checkoutData?.adults || 4;
  const bookingChildren = checkoutData?.children || 0;
  const bookingRooms = checkoutData?.rooms || 2;
  const bookingMealPlan = checkoutData?.mealPlan || 'with-food';
  const bookingCheckIn = checkoutData?.checkIn || '14 Oct 2026';
  const bookingCheckOut = checkoutData?.checkOut || '21 Oct 2026';

  const pricePerNight = villa?.pricePerNight || 48000;
  const staySubtotal = checkoutData?.staySubtotal || pricePerNight * bookingNights;
  const mealTotal = checkoutData?.mealPrice !== undefined
    ? checkoutData.mealPrice
    : bookingMealPlan === 'with-food'
    ? 2500 * bookingGuests * bookingNights
    : 0;
  const cleaningFee = checkoutData?.cleaningFee || 3500;
  const serviceFee = checkoutData?.serviceFee || Math.round((staySubtotal + mealTotal) * 0.05);
  const totalPrice = checkoutData?.totalPrice || staySubtotal + mealTotal + cleaningFee + serviceFee;

  const totalPaise = Math.round(totalPrice * 100);
  const advancePaise = Math.round(totalPaise * 0.3);
  const amountDue = (paymentPlan === 'advance' ? advancePaise : totalPaise) / 100;
  const balanceDue = (totalPaise - advancePaise) / 100;

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showPaymentOptions) {
      setShowPaymentOptions(true);
      return;
    }
    if (!paymentPlan || isProcessing) return;
    setIsProcessing(true);

    const refCode = `SV-${Math.floor(100000 + Math.random() * 900000)}`;
    const newBookingId = `b-${Date.now()}`;
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();

    const confirmedBooking = {
      id: newBookingId,
      reference: refCode,
      villaId: villa?.id || villaId,
      villaName: villa?.name || 'Luxury Estate',
      villaLocation: villa?.location || 'Maharashtra',
      villaImage: villa?.image || '',
      checkIn: bookingCheckIn,
      checkOut: bookingCheckOut,
      nights: bookingNights,
      guests: bookingGuests,
      adults: bookingAdults,
      children: bookingChildren,
      rooms: bookingRooms,
      mealPlan: bookingMealPlan,
      mealPrice: mealTotal,
      guestName: fullName,
      guestEmail: email,
      guestPhone: phone,
      specialRequests: specialRequests || undefined,
      totalPrice,
      staySubtotal,
      cleaningFee,
      serviceFee,
      paymentPlan,
      simulatedAmountPaid: amountDue,
      simulatedBalanceDue: paymentPlan === 'advance' ? balanceDue : 0,
      currency: villa?.currency || '₹',
      status: 'Confirmed' as const,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    try {
      // Store in individual cache for /booking/[id]
      localStorage.setItem(
        `bookstay-booking-${newBookingId}`,
        JSON.stringify({
          booking: confirmedBooking,
          villa: villa
            ? {
                id: villa.id,
                name: villa.name,
                description: villa.description,
                bedrooms: villa.bedrooms,
                bathrooms: villa.bathrooms,
                maxGuests: villa.maxGuests,
                rating: villa.rating,
                reviewsCount: villa.reviewsCount,
                pricePerNight: villa.pricePerNight,
                currency: villa.currency,
              }
            : null,
        })
      );

      // Store in all bookings list for /my-bookings
      const existing = localStorage.getItem('bookstay-bookings');
      const list = existing ? JSON.parse(existing) : [];
      list.unshift(confirmedBooking);
      localStorage.setItem('bookstay-bookings', JSON.stringify(list));

      // Clean pending checkout
      localStorage.removeItem('bookstay-pending-checkout');
    } catch (err) {
      console.error('Failed to save booking', err);
    }

    setTimeout(() => {
      setIsProcessing(false);
      setPaymentSuccess(true);
      setTimeout(() => {
        router.push(`/booking/${newBookingId}`);
      }, 900);
    }, 1200);
  };

  return (
    <div className="checkout-page-root">
      {/* NAVBAR */}
      <header className="prop-navbar">
        <div className="prop-navbar-inner">
          <div className="prop-nav-left">
            <Link href={`/property/${villaId}`} className="prop-back-link">
              <ArrowLeft size={16} />
              <span className="header-label-full">Back to Property</span><span className="header-label-short">Property</span>
            </Link>
          </div>

          <Link href="/" className="prop-brand" aria-label="Bookstay home">
            <BookstayLogo variant="dark" height={52} />
          </Link>

          <div className="prop-nav-right">
            <span className="prop-verified-badge" title="256-Bit SSL Encrypted"><ShieldCheck size={13} /><span className="header-label-full">256-Bit SSL Encrypted</span><span className="header-label-short">SSL secured</span></span>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="checkout-main-container">
        <div className="checkout-page-title-row">
          <h1>Complete Your Reservation</h1>
          <p>Please provide guest contact details to receive your instant tax invoice and stay voucher.</p>
        </div>

        <div className="checkout-layout-grid">
          {/* LEFT COLUMN: GUEST DETAILS & PAYMENT FORM */}
          <div className="checkout-form-column">
            {paymentSuccess ? (
              <div className="checkout-card checkout-success-card">
                <div className="success-icon-badge">
                  <Check size={36} />
                </div>
                <h2>Test booking confirmed</h2>
                <p>Generating your tax invoice &amp; booking confirmation voucher…</p>
              </div>
            ) : (
              <form onSubmit={handlePaySubmit} className="checkout-actual-form">
                {/* 1. GUEST CONTACT DETAILS CARD */}
                <div className="checkout-card">
                  <div className="checkout-card-header">
                    <span className="checkout-step-badge">Step 1</span>
                    <h2>Guest Information</h2>
                  </div>

                  <div className="checkout-fields-grid">
                    <div className="checkout-field">
                      <label>First Name <span className="req">*</span></label>
                      <div className="input-with-icon">
                        <User size={16} className="input-icon" />
                        <input
                          type="text"
                          placeholder="e.g. Aarav"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="checkout-field">
                      <label>Last Name <span className="req">*</span></label>
                      <div className="input-with-icon">
                        <User size={16} className="input-icon" />
                        <input
                          type="text"
                          placeholder="e.g. Mehta"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="checkout-field">
                      <label>Email Address (For Booking Voucher) <span className="req">*</span></label>
                      <div className="input-with-icon">
                        <Mail size={16} className="input-icon" />
                        <input
                          type="email"
                          placeholder="aarav.mehta@bookstay.in"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="checkout-field">
                      <label>Mobile Number <span className="req">*</span></label>
                      <div className="input-with-icon">
                        <Phone size={16} className="input-icon" />
                        <input
                          type="tel"
                          placeholder="Enter your mobile number"
                          inputMode="numeric"
                          pattern="[0-9]{10}"
                          title="Enter a 10-digit phone number"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. SPECIAL REQUESTS */}
                <div className="checkout-card">
                  <div className="checkout-card-header">
                    <span className="checkout-step-badge">Step 2</span>
                    <h2>Special Requests &amp; Arrival Notes (Optional)</h2>
                  </div>

                  <div className="checkout-field">
                    <textarea
                      placeholder="e.g. Dietary preferences, arrival time or a special occasion…"
                      rows={3}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      className="checkout-textarea"
                    />
                  </div>
                </div>

                {/* 3. FINAL PAY ACTION */}
                <div className="checkout-pay-action-box">
                  <p className="checkout-terms-note">Demo checkout. No money will be collected.</p>
                  {showPaymentOptions && (
                    <fieldset className="checkout-payment-options">
                      <legend>Choose how to pay</legend>
                      <label>
                        <input type="radio" name="payment-plan" value="advance" autoFocus required disabled={isProcessing} checked={paymentPlan === 'advance'} onChange={() => setPaymentPlan('advance')} />
                        <span><strong>Pay 30% advance to confirm</strong><small>₹{formatINR(advancePaise / 100)} now · ₹{formatINR(balanceDue)} remaining</small></span>
                      </label>
                      <label>
                        <input type="radio" name="payment-plan" value="full" required disabled={isProcessing} checked={paymentPlan === 'full'} onChange={() => setPaymentPlan('full')} />
                        <span><strong>Pay full online</strong><small>₹{formatINR(totalPaise / 100)} now · No balance remaining</small></span>
                      </label>
                    </fieldset>
                  )}

                  <button
                    type="submit"
                    className="prop-confirm-reservation-btn checkout-pay-btn"
                    disabled={isProcessing || (showPaymentOptions && !paymentPlan)}
                    aria-expanded={showPaymentOptions}
                    id="checkout-pay-btn"
                  >
                    <CreditCard size={18} />
                    <span>
                      {isProcessing
                        ? 'Confirming test booking…'
                        : (paymentPlan ? `Pay ₹${formatINR(amountDue)} & Confirm Stay` : 'Pay now')}
                    </span>
                  </button>

                  <p className="checkout-terms-note">
                    By clicking <strong>Pay</strong>, you agree to Bookstay&apos;s Terms of Booking and Cancellation Policy.
                  </p>
                </div>
              </form>
            )}
          </div>

          {/* RIGHT COLUMN: BOOKING & FARE SUMMARY (STICKY) */}
          <div className="checkout-summary-column">
            <div className="checkout-summary-card">
              <div className="summary-villa-header">
                {villa?.image && (
                  <img
                    src={villa.image}
                    alt={villa.name}
                    className="summary-villa-img"
                  />
                )}
                <div>
                  <span className="summary-tag">
                    <CheckCircle2 size={12} /> Confirmed Stay
                  </span>
                  <h3>{villa?.name || 'Bookstay Sanctuary'}</h3>
                  <p className="summary-location">
                    <MapPin size={13} /> {villa?.location || 'Maharashtra'}
                  </p>
                  <div className="summary-rating">
                    <Star size={13} fill="currentColor" /> {villa?.rating || '4.95'} ({villa?.reviewsCount || 42} reviews)
                  </div>
                </div>
              </div>

              <div className="summary-divider" />

              {/* RESERVATION ATTRIBUTES */}
              <div className="summary-details-list">
                <div className="summary-row">
                  <div className="summary-icon-label">
                    <Calendar size={15} />
                    <span>Dates</span>
                  </div>
                  <strong>{bookingCheckIn} – {bookingCheckOut} ({bookingNights} Nights)</strong>
                </div>

                <div className="summary-row">
                  <div className="summary-icon-label">
                    <Users size={15} />
                    <span>Guests</span>
                  </div>
                  <strong>
                    {bookingGuests} Guests ({bookingAdults} Adults{bookingChildren > 0 ? `, ${bookingChildren} Ch` : ''}), {bookingRooms} Rooms
                  </strong>
                </div>

                <div className="summary-row">
                  <div className="summary-icon-label">
                    {bookingMealPlan === 'with-food' ? (
                      <Utensils size={15} className="text-forest" />
                    ) : (
                      <Coffee size={15} />
                    )}
                    <span>Dining Plan</span>
                  </div>
                  <strong className={bookingMealPlan === 'with-food' ? 'text-forest' : ''}>
                    {bookingMealPlan === 'with-food'
                      ? '🍽️ With Food (Private Chef)'
                      : '🏡 Without Food (Villa Only)'}
                  </strong>
                </div>
              </div>

              <div className="summary-divider" />

              {/* ITEMIZED PRICE BREAKDOWN */}
              <div className="prop-price-breakdown">
                <div className="p-row">
                  <span>
                    Villa Stay ({villa?.currency || '₹'}{formatINR(pricePerNight)} × {bookingNights}n)
                  </span>
                  <span>
                    {villa?.currency || '₹'}{formatINR(staySubtotal)}
                  </span>
                </div>

                {bookingMealPlan === 'with-food' ? (
                  <div className="p-row meal-highlight-row">
                    <span>Royal Gourmet Food ({bookingGuests}g × {bookingNights}n)</span>
                    <span className="text-forest">
                      +{villa?.currency || '₹'}{formatINR(mealTotal)}
                    </span>
                  </div>
                ) : (
                  <div className="p-row">
                    <span>Dining Plan: Villa Only (No Meals)</span>
                    <span>₹0</span>
                  </div>
                )}

                <div className="p-row">
                  <span>Cleaning &amp; Maintenance Fee</span>
                  <span>{villa?.currency || '₹'}{formatINR(cleaningFee)}</span>
                </div>

                <div className="p-row">
                  <span>Bookstay Concierge Fee (5%)</span>
                  <span>{villa?.currency || '₹'}{formatINR(serviceFee)}</span>
                </div>

                <div className="p-divider" />

                <div className="p-row p-total">
                  <strong>Total Payable (INR)</strong>
                  <strong>
                    {villa?.currency || '₹'}{formatINR(totalPrice)}
                  </strong>
                </div>
              </div>

              <div className="summary-guarantee-strip">
                <CheckCircle2 size={15} color="#16a34a" />
                <span>Free cancellation up to 7 days prior to check-in</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
