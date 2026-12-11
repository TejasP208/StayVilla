'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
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
import { formatINR, soulstoneVillaId, Villa } from '@/lib/villas';
import { differenceInCalendarDays, parseISO, startOfToday } from 'date-fns';
import { priceSoulstoneStay } from '@/lib/soulstone-pricing';
import { getEffectiveVillaById } from '@/lib/admin-store';
import { supabase } from '@/lib/supabase';
import { BookstayLogo } from '@/components/BookstayLogo';

interface PendingCheckout {
  villaId: string;
  villaName: string;
  villaLocation: string;
  villaImage: string;
  checkIn: string;
  checkOut: string;
  arrivalDate?: string;
  departureDate?: string;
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
  return <main className="section-pad"><h1>Online booking is unavailable</h1><Link href="/stays">Browse stays</Link></main>;
}

// Retained for the future payment integration.
function CheckoutForm() {
  const params = useParams();
  const router = useRouter();
  const villaId = params.id as string;
  const isSoulstone = villaId === soulstoneVillaId;

  const [villa, setVilla] = useState<Villa | null>(null);
  const [checkoutData, setCheckoutData] = useState<PendingCheckout | null>(null);
  const [loading, setLoading] = useState(true);

  // Form Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const editedGuestFields = useRef({ firstName: false, lastName: false, email: false });

  useEffect(() => {
    let cancelled = false;
    void supabase.auth.getUser().then(({ data: { user }, error }) => {
      if (cancelled || error || !user) return;
      const metadata = user.user_metadata ?? {};
      const name = [metadata.full_name, metadata.name]
        .find(value => typeof value === 'string' && value.trim());
      const [givenName = '', ...familyNames] = name?.trim().split(/\s+/) ?? [];
      const fields = editedGuestFields.current;
      if (!fields.firstName) setFirstName(givenName);
      if (!fields.lastName) setLastName(familyNames.join(' '));
      if (!fields.email) setEmail(user.email ?? '');
    });
    return () => { cancelled = true; };
  }, []);

  const [verifiedPhone, setVerifiedPhone] = useState('');
  const [otpRequest, setOtpRequest] = useState<{ phone: string; type: 'sms' | 'phone_change' } | null>(null);
  const [otp, setOtp] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState('');
  const mobile = '+91' + phone;
  const phoneVerified = verifiedPhone === mobile;

  async function sendCheckoutOtp() {
    if (phone.length !== 10 || otpBusy) return;
    setOtpBusy(true);
    setCheckoutMessage('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const currentPhone = session?.user.phone;
      if (session?.user.phone_confirmed_at && currentPhone?.replace(/^\+/, '') === mobile.slice(1)) {
        setVerifiedPhone(mobile);
        return;
      }
      if (session && currentPhone) {
        setCheckoutMessage('Use your account’s verified number, or sign out to book with a different number.');
        return;
      }
      const { error } = session
        ? await supabase.auth.updateUser({ phone: mobile })
        : await supabase.auth.signInWithOtp({ phone: mobile, options: { data: { full_name: [firstName.trim(), lastName.trim()].filter(Boolean).join(' ') } } });
      if (error) throw error;
      setOtp('');
      setOtpRequest({ phone: mobile, type: session ? 'phone_change' : 'sms' });
    } catch (error) {
      setCheckoutMessage(error instanceof Error ? error.message : 'Could not send the code. Try again.');
    } finally {
      setOtpBusy(false);
    }
  }

  async function verifyCheckoutOtp() {
    if (!otpRequest || otpRequest.phone !== mobile || otp.length !== 6 || otpBusy) return;
    setOtpBusy(true);
    setCheckoutMessage('');
    try {
      const { error } = await supabase.auth.verifyOtp({ phone: mobile, token: otp, type: otpRequest.type });
      if (error) throw error;
      setVerifiedPhone(mobile);
      setOtpRequest(null);
      setOtp('');
    } catch (error) {
      setCheckoutMessage(error instanceof Error ? error.message : 'Could not verify the code.');
    } finally {
      setOtpBusy(false);
    }
  }

  // Payment Processing State
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);
  const [paymentPlan, setPaymentPlan] = useState<'advance' | 'full' | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    const updateVillaData = () => {
      setVilla(getEffectiveVillaById(villaId) ?? null);
    };

    updateVillaData();
    window.addEventListener('bookstay-villas-updated', updateVillaData);

    // Try loading pending checkout data
    try {
      const stored = localStorage.getItem('bookstay-pending-checkout');
      if (stored) {
        const parsed = JSON.parse(stored);
        setCheckoutData(parsed.villaId === villaId ? parsed : null);
      } else {
        setCheckoutData(null);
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
  const arrival = parseISO(checkoutData?.arrivalDate ?? '');
  const departure = parseISO(checkoutData?.departureDate ?? '');
  const soulstoneQuote = isSoulstone && checkoutData?.villaId === villaId && villa?.pricePerNight != null
    && arrival >= startOfToday() && differenceInCalendarDays(departure, arrival) === checkoutData.nights && checkoutData.nights > 0
    && Number.isInteger(bookingGuests) && bookingGuests >= 1 && bookingGuests === bookingAdults + bookingChildren && bookingGuests <= (villa.maxGuests ?? 10)
    && bookingRooms >= 1 && bookingRooms <= villa.bedrooms
    ? priceSoulstoneStay(arrival, departure, pricePerNight, bookingGuests, bookingMealPlan === 'with-food')
    : null;
  const foodIncludedNights = soulstoneQuote?.foodIncludedNights ?? 0;
  const staySubtotal = soulstoneQuote?.staySubtotal ?? checkoutData?.staySubtotal ?? pricePerNight * bookingNights;
  const mealTotal = soulstoneQuote?.mealTotal ?? (checkoutData?.mealPrice !== undefined
    ? checkoutData.mealPrice
    : bookingMealPlan === 'with-food'
    ? 2500 * bookingGuests * bookingNights
    : 0);
  const cleaningFee = isSoulstone ? 0 : (checkoutData?.cleaningFee ?? 3500);
  const serviceFee = isSoulstone ? 0 : (checkoutData?.serviceFee ?? Math.round((staySubtotal + mealTotal) * 0.05));
  const totalPrice = isSoulstone ? staySubtotal + mealTotal : (checkoutData?.totalPrice ?? staySubtotal + mealTotal + cleaningFee + serviceFee);

  const totalPaise = Math.round(totalPrice * 100);
  const advancePaise = Math.round(totalPaise * 0.3);
  const amountDue = (paymentPlan === 'advance' ? advancePaise : totalPaise) / 100;
  const balanceDue = (totalPaise - advancePaise) / 100;

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSoulstone && !soulstoneQuote) return;
    if (!showPaymentOptions) {
      setShowPaymentOptions(true);
      return;
    }
    if (!paymentPlan || isProcessing) return;
    if (!phoneVerified) {
      setCheckoutMessage('Verify your mobile number before continuing.');
      return;
    }
    setIsProcessing(true);

    const refCode = `SV-${Math.floor(100000 + Math.random() * 900000)}`;
    const newBookingId = `guest-${crypto.randomUUID()}`;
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
      foodIncludedNights,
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
      const { error } = await supabase.rpc('save_bookstay_demo_booking', { booking_data: confirmedBooking });
      if (error) throw error;
      try { localStorage.removeItem('bookstay-pending-checkout'); } catch {}
      setPaymentSuccess(true);
      router.push(`/booking/${newBookingId}`);
    } catch {
      setCheckoutMessage('Your booking could not be saved. Check your connection and try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) return null;
  if (!villa || villa.pricePerNight === null) return (
    <main className="results-empty">
      <h1>{villa ? 'Online booking opens once rates are available' : 'Stay unavailable'}</h1>
      <Link className="outline-link" href={villa ? `/property/${villa.id}` : '/stays'}>
        {villa ? 'View booking details' : 'Browse available stays'}
      </Link>
    </main>
  );

  if (isSoulstone && !soulstoneQuote) return (
    <main className="results-empty">
      <h1>Choose your stay dates to continue</h1>
      <Link className="outline-link" href={`/property/${villa.id}#reservation-widget`}>Back to the villa</Link>
    </main>
  );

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
                          placeholder="Enter your first name"
                          value={firstName}
                          onChange={(e) => { editedGuestFields.current.firstName = true; setFirstName(e.target.value); }}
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
                          placeholder="Enter your last name"
                          value={lastName}
                          onChange={(e) => { editedGuestFields.current.lastName = true; setLastName(e.target.value); }}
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
                          placeholder="Enter your email address"
                          value={email}
                          onChange={(e) => { editedGuestFields.current.email = true; setEmail(e.target.value); }}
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
                          disabled={otpBusy || isProcessing}
                          onChange={(e) => {
                            setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10));
                            setVerifiedPhone('');
                            setOtpRequest(null);
                            setOtp('');
                            setCheckoutMessage('');
                          }}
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
                  <fieldset className="checkout-payment-options">
                    <legend>Verify your mobile number</legend>
                    <p>Use this number to sign in later and view your booking.</p>
                    {phoneVerified ? <p role="status">Mobile number verified.</p> : <>
                      <button type="button" className="outline-link" disabled={phone.length !== 10 || otpBusy} onClick={sendCheckoutOtp}>
                        {otpBusy ? 'Please wait…' : otpRequest ? 'Resend code' : 'Send verification code'}
                      </button>
                      {otpRequest && <>
                        <label htmlFor="checkout-otp">Six-digit code</label>
                        <input id="checkout-otp" inputMode="numeric" autoComplete="one-time-code" value={otp}
                          onChange={event => setOtp(event.target.value.replace(/[^0-9]/g, '').slice(0, 6))} />
                        <button type="button" className="outline-link" disabled={otp.length !== 6 || otpBusy} onClick={verifyCheckoutOtp}>Verify number</button>
                      </>}
                    </>}
                  </fieldset>
                  {checkoutMessage && <p role="alert">{checkoutMessage}</p>}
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
                    disabled={isProcessing || (showPaymentOptions && (!paymentPlan || !phoneVerified))}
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
                    {villa.rating && <><Star size={13} fill="currentColor" /> {villa.rating} ({villa.reviewsCount} reviews)</>}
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
                    {isSoulstone
                      ? (foodIncludedNights === bookingNights ? 'Food included' : mealTotal > 0 ? 'Food added' : foodIncludedNights > 0 ? 'Food included on 31 December' : 'Villa stay only')
                      : bookingMealPlan === 'with-food'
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
                    {isSoulstone ? `Villa stay (${bookingNights} ${bookingNights === 1 ? 'night' : 'nights'})` : `Villa Stay (${villa.currency}${formatINR(pricePerNight)} × ${bookingNights}n)`}
                  </span>
                  <span>
                    {villa?.currency || '₹'}{formatINR(staySubtotal)}
                  </span>
                </div>

                {isSoulstone && foodIncludedNights > 0 && <div className="p-row"><span>Food on 31 December</span><span>Included</span></div>}
                {isSoulstone && mealTotal > 0 && <div className="p-row"><span>Food add-on</span><span>{villa.currency}{formatINR(mealTotal)}</span></div>}
                {!isSoulstone && (bookingMealPlan === 'with-food' ? (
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
                ))}

                {!isSoulstone && <><div className="p-row">
                  <span>Cleaning &amp; Maintenance Fee</span>
                  <span>{villa?.currency || '₹'}{formatINR(cleaningFee)}</span>
                </div>

                <div className="p-row">
                  <span>Bookstay Concierge Fee (5%)</span>
                  <span>{villa?.currency || '₹'}{formatINR(serviceFee)}</span>
                </div></>}

                <div className="p-divider" />

                <div className="p-row p-total">
                  <strong>Total Payable (INR)</strong>
                  <strong>
                    {villa?.currency || '₹'}{formatINR(totalPrice)}
                  </strong>
                </div>
              </div>

              {!isSoulstone && <div className="summary-guarantee-strip">
                <CheckCircle2 size={15} color="#16a34a" />
                <span>Free cancellation up to 7 days prior to check-in</span>
              </div>}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
