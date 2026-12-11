'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Images,
  Star,
  MapPin,
  BedDouble,
  Bath,
  Users,
  Share2,
  Check,
  Calendar as CalendarIcon,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  X,
  Clock,
  Waves,
  Utensils,
  Wifi,
  Coffee,
  Flame,
  Tv,
  Car,
  Wind,
  Compass,
  FileText,
  CalendarCheck,
  CheckCircle2,
  HelpCircle,
  Trees,
  Gamepad2,
} from 'lucide-react';
import {
  format,
  parseISO,
  addDays,
  differenceInCalendarDays,
  startOfToday,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isBefore,
  isAfter,
  addMonths,
  subMonths,
} from 'date-fns';
import { StayDatesDialog } from '@/components/StayDatesDialog';
import { readVillaSearch, searchValidation } from '@/lib/villa-search';
import { getVillaById, formatINR, soulstoneVillaId, Villa } from '@/lib/villas';
import { getSoulstoneStartingNightlyRate, priceSoulstoneStay, soulstoneRates } from '@/lib/soulstone-pricing';
import { getEffectiveVillaById } from '@/lib/admin-store';
import { destinationPhotos } from '@/lib/destination-photos';
import { maharashtraGuides } from '@/lib/maharashtra';
import { BookstayLogo } from '@/components/BookstayLogo';

// Helper icon component
function AmenityIcon({ name }: { name: string }) {
  switch (name) {
    case 'Waves':
      return <Waves size={20} />;
    case 'Utensils':
      return <Utensils size={20} />;
    case 'Wifi':
      return <Wifi size={20} />;
    case 'ShieldCheck':
      return <ShieldCheck size={20} />;
    case 'Sparkles':
      return <Compass size={20} />;
    case 'Car':
      return <Car size={20} />;
    case 'Coffee':
      return <Coffee size={20} />;
    case 'Tv':
      return <Tv size={20} />;
    case 'Flame':
      return <Flame size={20} />;
    case 'Wind':
      return <Wind size={20} />;
    case 'Bath':
      return <Bath size={20} />;
    case 'Trees':
      return <Trees size={20} />;
    case 'Gamepad2':
      return <Gamepad2 size={20} />;
    case 'Users':
      return <Users size={20} />;
    case 'Compass':
      return <Compass size={20} />;
    default:
      return <Compass size={20} />;
  }
}

export default function PropertyDetailPage() {
  const params = useParams();
  const villaId = params.id as string;
  const query = readVillaSearch(useSearchParams());

  const [villa, setVilla] = useState(() => getVillaById(villaId));

  useEffect(() => {
    const syncVilla = () => {
      setVilla(getEffectiveVillaById(villaId));
    };
    syncVilla();
    window.addEventListener('bookstay-villas-updated', syncVilla);
    window.addEventListener('storage', syncVilla);
    return () => {
      window.removeEventListener('bookstay-villas-updated', syncVilla);
      window.removeEventListener('storage', syncVilla);
    };
  }, [villaId]);

  if (!villa || villa.id !== villaId) return (
    <main className="results-empty">
      <h1>Stay unavailable</h1>
      <Link className="outline-link" href="/stays">Browse available stays</Link>
    </main>
  );

  if (searchValidation(query)) {
    return <main className="section-pad">
      <h1>Choose your stay dates</h1>
      <p>Select check-in and check-out dates to view {villa.name}.</p>
      <StayDatesDialog villaId={villa.id} villaName={villa.name} initial={{ ...query, location: villa.region }} defaultOpen>
        <button type="button" className="outline-link">Choose dates</button>
      </StayDatesDialog>
    </main>;
  }
  return <PropertyDetails key={villa.id + query.checkIn + query.checkOut} villa={villa} />;
}

function PropertyDetails({ villa }: { villa: Villa }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAashray = villa.id === 'aashray-villa';
  const displayPrice = (amount: number) => isAashray ? 'XXX' : villa.currency + formatINR(amount);
  const isSoulstone = villa.id === soulstoneVillaId;
  const sleepingRooms = villa.rooms?.length ? villa.rooms : isSoulstone
    ? Array.from({ length: villa.bedrooms }, (_, index) => ({
        name: `Bedroom ${index + 1}`, bedType: '', features: 'Air-conditioned bedroom', enSuite: false,
      }))
    : [];
  const caretakerSupport = isSoulstone && villa.amenities.find((amenity) => amenity.label === '2 dedicated caretakers');
  const nightlyRate = villa.pricePerNight;
  const displayRate = isSoulstone && nightlyRate !== null ? getSoulstoneStartingNightlyRate(nightlyRate) : nightlyRate;
  const localGuide = maharashtraGuides.find((guide) => guide.name === villa.region);
  const destinationPhoto = localGuide && destinationPhotos[localGuide.name];
  const today = useMemo(() => startOfToday(), []);
  const search = readVillaSearch(searchParams);

  const [checkIn, setCheckIn] = useState<Date | null>(() => parseISO(searchParams.get('checkIn') ?? ''));
  const [checkOut, setCheckOut] = useState<Date | null>(() => parseISO(searchParams.get('checkOut') ?? ''));

  // Guests & Rooms state
  const [adults, setAdults] = useState(search.adults);
  const [childrenCount, setChildrenCount] = useState(search.children);
  const [roomsCount, setRoomsCount] = useState(search.rooms);

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isGuestPickerOpen, setIsGuestPickerOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<Date>(checkIn || today);
  const [selectingMode, setSelectingMode] = useState<'in' | 'out'>(() => checkIn && !checkOut ? 'out' : 'in');

  // Lightbox / Full Gallery State
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const closeGalleryRef = useRef<HTMLButtonElement>(null);

  // Share state
  const [copiedLink, setCopiedLink] = useState(false);

  // Reservation Confirmation Modal
  const [bookingSuccessModal, setBookingSuccessModal] = useState(false);
  const [lastBookingId, setLastBookingId] = useState<string>('');
  const [lastBookingRef, setLastBookingRef] = useState<string>('');
  const [isReserving, setIsReserving] = useState(false);

  const datePickerRef = useRef<HTMLDivElement>(null);
  const guestPickerRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (datePickerRef.current && !datePickerRef.current.contains(e.target as Node)) {
        setIsDatePickerOpen(false);
      }
      if (guestPickerRef.current && !guestPickerRef.current.contains(e.target as Node)) {
        setIsGuestPickerOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  // Meal Plan option: 'with-food' | 'without-food'
  const [mealOption, setMealOption] = useState<'with-food' | 'without-food'>(isSoulstone ? 'without-food' : 'with-food');

  // Calculate nights and prices
  const totalGuests = adults + childrenCount;
  const nights = useMemo(() => {
    if (checkIn && checkOut) {
      const diff = differenceInCalendarDays(checkOut, checkIn);
      return Math.max(0, diff);
    }
    return 0;
  }, [checkIn, checkOut]);

  const dateError = !checkIn || isBefore(checkIn, today) || !nights;
  const bookingError = dateError
    ? 'Choose check-in and checkout dates to see the total.'
    : villa.maxGuests !== null && totalGuests > villa.maxGuests
      ? `Choose up to ${villa.maxGuests} guests.`
      : roomsCount > villa.bedrooms ? `Choose up to ${villa.bedrooms} bedrooms.` : null;
  const needsDates = isSoulstone && dateError;
  const soulstoneQuote = isSoulstone && !bookingError && checkIn && checkOut && nightlyRate !== null
    ? priceSoulstoneStay(checkIn, checkOut, nightlyRate, totalGuests, mealOption === 'with-food')
    : null;
  const foodIncludedNights = soulstoneQuote?.foodIncludedNights ?? 0;
  const staySubtotal = soulstoneQuote?.staySubtotal ?? (nightlyRate ?? 0) * nights;
  const mealTotal = soulstoneQuote?.mealTotal ?? (mealOption === 'with-food' ? 2500 * totalGuests * nights : 0);
  const subtotal = staySubtotal + mealTotal;
  const cleaningFee = isSoulstone ? 0 : 3500;
  const serviceFee = isSoulstone ? 0 : Math.round(subtotal * 0.05);
  const totalPrice = subtotal + cleaningFee + serviceFee;

  // Calendar Day Click Handler
  const handleDateClick = (day: Date) => {
    if (isBefore(day, today)) return;

    if (selectingMode === 'in') {
      setCheckIn(day);
      if (checkOut && (isBefore(checkOut, day) || isSameDay(checkOut, day))) {
        setCheckOut(null);
      }
      setSelectingMode('out');
    } else {
      if (!checkIn || !isAfter(day, checkIn)) {
        return;
      } else {
        setCheckOut(day);
        setIsDatePickerOpen(false);
        setSelectingMode('in');
      }
    }
  };

  // Confirm Reservation Action -> Navigate to Guest Details & Checkout Page
  const handleConfirmReservation = () => {
    if (isAashray || nightlyRate === null || bookingError || !checkIn || !checkOut || isReserving) return;
    setIsReserving(true);

    const pendingCheckout = {
      villaId: villa.id,
      villaName: villa.name,
      villaLocation: villa.location,
      villaImage: villa.image,
      checkIn: format(checkIn, 'dd MMM yyyy'),
      checkOut: format(checkOut, 'dd MMM yyyy'),
      arrivalDate: format(checkIn, 'yyyy-MM-dd'),
      departureDate: format(checkOut, 'yyyy-MM-dd'),
      nights,
      guests: totalGuests,
      adults,
      children: childrenCount,
      rooms: roomsCount,
      mealPlan: mealOption,
      mealPrice: mealTotal,
      foodIncludedNights,
      staySubtotal,
      cleaningFee,
      serviceFee,
      totalPrice,
      currency: villa.currency,
      pricePerNight: villa.pricePerNight,
    };

    try {
      localStorage.setItem('bookstay-pending-checkout', JSON.stringify(pendingCheckout));
    } catch (e) {
      console.error('Failed to store pending checkout in localStorage', e);
    }

    router.push(`/checkout/${villa.id}`);
  };

  const handleBookingAction = () => {
    if (!needsDates) {
      handleConfirmReservation();
      return;
    }
    const validCheckIn = checkIn && !isBefore(checkIn, today);
    setCalendarMonth(validCheckIn ? checkIn : today);
    setSelectingMode(validCheckIn ? 'out' : 'in');
    setIsGuestPickerOpen(false);
    setIsDatePickerOpen(true);
    datePickerRef.current?.scrollIntoView({ block: 'center' });
  };

  // Calendar days generation
  const monthStart = startOfMonth(calendarMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const galleryPhotos = villa.galleryImages && villa.galleryImages.length > 0
    ? villa.galleryImages
    : [villa.image];
  const soulstoneExterior = '/villas/soulstone/villa-and-pool.webp';
  const galleryList = isSoulstone && galleryPhotos[0] === '/villas/soulstone/vaulted-bedroom.webp' && galleryPhotos.includes(soulstoneExterior)
    ? [soulstoneExterior, ...galleryPhotos.filter((photo) => photo !== soulstoneExterior)]
    : galleryPhotos;

  useEffect(() => {
    if (!isGalleryOpen) return;
    const trigger = document.activeElement;
    closeGalleryRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsGalleryOpen(false);
      if (event.key === 'ArrowLeft') setActiveGalleryIndex((index) => (index - 1 + galleryList.length) % galleryList.length);
      if (event.key === 'ArrowRight') setActiveGalleryIndex((index) => (index + 1) % galleryList.length);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (trigger instanceof HTMLElement) trigger.focus();
    };
  }, [isGalleryOpen, galleryList.length]);

  const locationParts = (villa.location?.trim() || villa.region || '').split(',').map((part) => part.trim()).filter(Boolean);
  const country = villa.country?.trim();
  if (country && !locationParts.some((part) => part.toLowerCase() === country.toLowerCase())) {
    locationParts.push(country);
  }

  return (
    <div className="prop-page-root">
      {/* TOP LUXURY NAVBAR */}
      <header className="prop-navbar">
        <div className="prop-navbar-inner">
          <div className="prop-nav-left">
            <Link href="/stays" className="prop-back-link">
              <ArrowLeft size={16} />
              <span>All Stays</span>
            </Link>
          </div>

          <Link href="/" className="prop-brand" aria-label="Bookstay home">
            <BookstayLogo variant="dark" height={52} />
          </Link>

          <div className="prop-nav-right">
            <button
              type="button"
              className="prop-action-btn"
              onClick={handleShare}
              title="Share property link"
            >
              {copiedLink ? <Check size={16} color="#16a34a" /> : <Share2 size={16} />}
              <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="prop-main-container">
        {/* PROPERTY TITLE HEADER */}
        <section className="prop-header-section">
          <div className="prop-header-badge-row">
            <span className="prop-tag-badge">{villa.tag}</span>
            {villa.rating && <div className="prop-rating-pill">
              <Star size={14} fill="currentColor" />
              <strong>{villa.rating}</strong>
              <span>({villa.reviewsCount} verified reviews)</span>
            </div>}
            {!isSoulstone && !isAashray && <span className="prop-verified-badge">
              <ShieldCheck size={14} /> Bookstay Verified Sanctuary
            </span>}
          </div>

          <h1 className="prop-title">{villa.name}</h1>

          <div className="prop-location-row">
            <MapPin size={16} className="loc-pin" aria-hidden="true" />
            <span>{locationParts.join(', ')}</span>
          </div>
        </section>

        {/* IMAGE SHOWCASE GALLERY */}
        <section className="prop-gallery-section">
          <div className="prop-mosaic-grid">
            {/* Primary Featured Large Photo */}
            <button
              type="button"
              aria-label={`View cover photo of ${villa.name}`}
              className="mosaic-item mosaic-item-primary"
              onClick={() => {
                setActiveGalleryIndex(0);
                setIsGalleryOpen(true);
              }}
            >
              <img src={galleryList[0]} alt={`${villa.name} cover image`} />
              <div className="mosaic-hover-overlay">
                <span>View Fullscreen</span>
              </div>
            </button>

            {/* Supporting 4 Grid Photos */}
            <div className="mosaic-subgrid">
              {galleryList.slice(1, 5).map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`View photo ${idx + 2} of ${villa.name}`}
                  className="mosaic-item mosaic-item-sub"
                  onClick={() => {
                    setActiveGalleryIndex(idx + 1);
                    setIsGalleryOpen(true);
                  }}
                >
                  <img src={imgUrl} alt={`${villa.name} detail ${idx + 1}`} />
                  <div className="mosaic-hover-overlay">
                    <span>View Photo</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="prop-all-photos-btn"
            onClick={() => {
              setActiveGalleryIndex(0);
              setIsGalleryOpen(true);
            }}
          >
            <Images size={15} /> Show all {galleryList.length} photos
          </button>
        </section>

        {/* MAIN TWO-COLUMN CONTENT & BOOKING SECTION */}
        <div className="prop-content-layout">
          {isAashray ? <AashraySections villa={villa} /> : (

          <div className="prop-left-column">
            {/* Specs Quick Strip */}
            <div className="prop-specs-bar">
              <div className="spec-card">
                <BedDouble size={20} />
                <div>
                  <strong>{villa.bedrooms} Bedrooms</strong>
                  <span>{isSoulstone ? 'Air-conditioned' : 'Private En-Suites'}</span>
                </div>
              </div>
              <div className="spec-card">
                {villa.maxGuests === null ? <><Waves size={20} /><div><strong>Private pool</strong></div></> : <><Users size={20} />
                <div>
                  <strong>Up to {villa.maxGuests} Guests</strong>
                  <span>Spacious Living</span>
                </div></>}
              </div>
              <div className="spec-card">
                <Bath size={20} />
                <div>
                  <strong>{villa.bathrooms} Bathrooms</strong>
                  <span>{isSoulstone ? 'With geysers' : 'Luxury Marble & Soaking Tubs'}</span>
                </div>
              </div>
            </div>

            {/* About & Description */}
            <div className="prop-section-box">
              <h2 className="section-title">About the villa</h2>
              <p className="prop-description-text">
                {villa.longDescription || villa.description}
              </p>
            </div>

            {localGuide && <section className="prop-section-box" aria-label="Local sightseeing">
              <h2 className="section-title">Explore around {localGuide.name}</h2>
              {destinationPhoto && <figure className="sightseeing-destination-photo">
                <img src={destinationPhoto.src} alt={destinationPhoto.alt} loading="lazy" decoding="async" />
                <figcaption>
                  {destinationPhoto.alt} · <a href={destinationPhoto.source}>{destinationPhoto.author}</a> · <a href={destinationPhoto.licenseUrl}>{destinationPhoto.license}</a> · Cropped for display
                </figcaption>
              </figure>}
              <p className="prop-description-text">{localGuide.description}</p>
              <ul className="sightseeing-places">{localGuide.places.map((place) => <li key={place}><MapPin size={15} aria-hidden="true" />{place}</li>)}</ul>
            </section>}

            {/* Luxury Amenities */}
            <div className="prop-section-box">
              <h2 className="section-title">Amenities &amp; Inclusions</h2>
              <div className="amenities-grid">
                {villa.amenities.map((am, i) => (
                  <div key={i} className="amenity-card">
                    <div className="amenity-icon-box">
                      <AmenityIcon name={am.icon} />
                    </div>
                    <div>
                      <h4 className="amenity-title">{am.label}</h4>
                      <p className="amenity-desc">{am.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sleeping Arrangements */}
            {sleepingRooms.length > 0 && (
              <div className="prop-section-box">
                <h2 className="section-title">Sleeping Arrangements</h2>
                <div className="rooms-grid">
                  {sleepingRooms.map((room, i) => (
                    <div key={i} className="room-card">
                      <div className="room-header">
                        <BedDouble size={20} />
                        <h4>{room.name}</h4>
                      </div>
                      {room.bedType && <span className="room-bed-type">{room.bedType}</span>}
                      <p className="room-features">{room.features}</p>
                      {room.enSuite && (
                        <span className="room-ensuite-badge">
                          <Check size={12} /> En-suite bathroom
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Host & Concierge Guarantee */}
            {villa.host && <div className="prop-section-box host-box">
              <div className="host-header">
                <img src={villa.host.avatar} alt={villa.host.name} className="host-avatar" />
                <div>
                  <h3 className="host-name">{villa.host.name}</h3>
                  <span className="host-role">{villa.host.role}</span>
                  <div className="host-badge">
                    <ShieldCheck size={14} /> {villa.host.badge}
                  </div>
                </div>
              </div>
              <p className="host-note">
                Our on-property hospitality staff and dedicated 24/7 Bookstay Concierge curate seamless airport transfers, customized dining itineraries, and private excursions tailored to your preferences.
              </p>
              <div className="host-stats">
                <div>
                  <label>Response Rate</label>
                  <span>{villa.host.responseRate}</span>
                </div>
                <div>
                  <label>Hospitality Rating</label>
                  <span>{villa.rating} / 5.0</span>
                </div>
              </div>
            </div>}

            {!villa.host && caretakerSupport && <section className="prop-section-box host-box">
              <div className="host-header">
                <Users size={28} aria-hidden="true" />
                <div>
                  <h2 className="host-name">Your host</h2>
                  <span className="host-role">{caretakerSupport.label}</span>
                </div>
              </div>
              <p className="host-note">{caretakerSupport.description}</p>
            </section>}

            {/* Guest Reviews */}
            {villa.reviews && villa.reviews.length > 0 && (
              <div className="prop-section-box">
                <div className="reviews-header">
                  <h2 className="section-title">Guest Reviews</h2>
                  <div className="reviews-score">
                    <Star size={16} fill="currentColor" />
                    <strong>{villa.rating}</strong>
                    <span>· {villa.reviewsCount} reviews</span>
                  </div>
                </div>
                <div className="reviews-list">
                  {villa.reviews.map((rev) => (
                    <div key={rev.id} className="review-card">
                      <div className="rev-author-row">
                        <img src={rev.avatar} alt={rev.author} className="rev-avatar" />
                        <div>
                          <strong>{rev.author}</strong>
                          <span>{rev.date} · {rev.stayType}</span>
                        </div>
                        <div className="rev-stars">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} size={13} fill="#c8a46a" color="#c8a46a" />
                          ))}
                        </div>
                      </div>
                      <p className="rev-comment">&quot;{rev.comment}&quot;</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* House Rules & Policies */}
            <div className="prop-section-box">
              <h2 className="section-title">Stay Policies &amp; House Rules</h2>
              <div className="rules-list">
                {villa.houseRules.map((rule, idx) => (
                  <div key={idx} className="rule-item">
                    <Clock size={16} className="rule-icon" />
                    <span>{rule}</span>
                  </div>
                ))}
                {!isSoulstone && <div className="rule-item">
                  <ShieldCheck size={16} className="rule-icon" />
                  <span>Free cancellation up to 7 days before arrival date.</span>
                </div>}
              </div>
            </div>

            {/* Highlights List */}
            {villa.highlights && villa.highlights.length > 0 && (
              <div className="prop-section-box">
                <h2 className="section-title">Property Highlights</h2>
                <div className="highlights-grid">
                  {villa.highlights.map((hl, i) => (
                    <div key={i} className="highlight-pill">
                      <CheckCircle2 size={16} className="highlight-check" />
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          )}
          {/* RIGHT COLUMN: BOOKING RESERVATION CARD (STICKY) */}
          <div className="prop-right-column">
            {displayRate === null ? <section className="prop-booking-card prop-booking-notice" id="reservation-widget">
              <h2 className="section-title">Book with Bookstay</h2>
              <p>Online booking opens once nightly rates are available.</p>
            </section> : <div className="prop-booking-card" id="reservation-widget">
              <div className="booking-card-header">
                <div className="booking-rate">
                  {isSoulstone && <span className="unit">From</span>}
                  {!isAashray && <span className="currency">{villa.currency}</span>}
                  <span className="price">{isAashray ? 'XXX' : formatINR(displayRate)}</span>
                  <span className="unit">/ night</span>
                </div>
                {villa.rating && <div className="booking-score">
                  <Star size={14} fill="currentColor" /> {villa.rating} ({villa.reviewsCount})
                </div>}
              </div>

              {/* DATE SELECTION ACCORDION / PICKER */}
              <div className="booking-selectors-box" ref={datePickerRef}>
                <div
                  className="selector-row dates-trigger"
                  onClick={() => {
                    setIsDatePickerOpen(!isDatePickerOpen);
                    setIsGuestPickerOpen(false);
                  }}
                >
                  <div className="date-half">
                    <label>CHECK-IN</label>
                    <span>{checkIn ? format(checkIn, 'dd MMM yyyy') : 'Select date'}</span>
                  </div>
                  <div className="date-divider" />
                  <div className="date-half">
                    <label>CHECKOUT</label>
                    <span>{checkOut ? format(checkOut, 'dd MMM yyyy') : 'Select date'}</span>
                  </div>
                </div>

                {isDatePickerOpen && (
                  <div className="inline-calendar-popover">
                    <div className="cal-nav-row">
                      <button
                        type="button"
                        className="cal-btn"
                        onClick={() => setCalendarMonth(subMonths(calendarMonth, 1))}
                        disabled={isBefore(startOfMonth(calendarMonth), startOfMonth(today))}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <span className="cal-current-month">
                        {format(calendarMonth, 'MMMM yyyy')}
                      </span>
                      <button
                        type="button"
                        className="cal-btn"
                        onClick={() => setCalendarMonth(addMonths(calendarMonth, 1))}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>

                    <div className="cal-days-header">
                      {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                        <span key={d}>{d}</span>
                      ))}
                    </div>

                    <div className="cal-days-grid">
                      {calendarDays.map((day, i) => {
                        const isPast = isBefore(day, today);
                        const isSelectedIn = checkIn && isSameDay(day, checkIn);
                        const isSelectedOut = checkOut && isSameDay(day, checkOut);
                        const isInRange =
                          checkIn &&
                          checkOut &&
                          isAfter(day, checkIn) &&
                          isBefore(day, checkOut);
                        const isCurrentM = isSameMonth(day, calendarMonth);

                        return (
                          <button
                            key={i}
                            type="button"
                            disabled={isPast || !isCurrentM}
                            className={`cal-day-cell ${isPast || !isCurrentM ? 'disabled' : ''} ${
                              isSelectedIn ? 'selected-in' : ''
                            } ${isSelectedOut ? 'selected-out' : ''} ${
                              isInRange ? 'in-range' : ''
                            }`}
                            onClick={() => handleDateClick(day)}
                          >
                            {format(day, 'd')}
                          </button>
                        );
                      })}
                    </div>

                    <div className="cal-footer">
                      <span>{nights} Nights selected</span>
                      <button
                        type="button"
                        className="cal-close-btn"
                        onClick={() => setIsDatePickerOpen(false)}
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}

                {/* GUEST & ROOM SELECTION */}
                <div className="guest-selector-container" ref={guestPickerRef}>
                  <div
                    className="selector-row guest-trigger"
                    onClick={() => {
                      setIsGuestPickerOpen(!isGuestPickerOpen);
                      setIsDatePickerOpen(false);
                    }}
                  >
                    <label>GUESTS & ROOMS</label>
                    <span className="guest-summary-text">
                      {totalGuests} {totalGuests === 1 ? 'Guest' : 'Guests'} ({adults} Adults
                      {childrenCount > 0 ? `, ${childrenCount} Children` : ''}), {roomsCount}{' '}
                      {roomsCount === 1 ? 'Room' : 'Rooms'}
                    </span>
                  </div>

                  {isGuestPickerOpen && (
                    <div className="inline-guests-popover">
                      {/* Adults */}
                      <div className="guest-counter-row">
                        <div>
                          <strong>Adults</strong>
                          <small>Age 13+</small>
                        </div>
                        <div className="counter-controls">
                          <button
                            type="button"
                            disabled={adults <= 1}
                            onClick={() => setAdults(Math.max(1, adults - 1))}
                          >
                            -
                          </button>
                          <span>{adults}</span>
                          <button
                            type="button"
                            disabled={villa.maxGuests !== null && totalGuests >= villa.maxGuests}
                            onClick={() => setAdults(adults + 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Children */}
                      <div className="guest-counter-row">
                        <div>
                          <strong>Children</strong>
                          <small>Ages 2–12</small>
                        </div>
                        <div className="counter-controls">
                          <button
                            type="button"
                            disabled={childrenCount <= 0}
                            onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                          >
                            -
                          </button>
                          <span>{childrenCount}</span>
                          <button
                            type="button"
                            disabled={villa.maxGuests !== null && totalGuests >= villa.maxGuests}
                            onClick={() => setChildrenCount(childrenCount + 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Rooms */}
                      <div className="guest-counter-row">
                        <div>
                          <strong>Bedrooms</strong>
                          <small>Max {villa.bedrooms} rooms</small>
                        </div>
                        <div className="counter-controls">
                          <button
                            type="button"
                            disabled={roomsCount <= 1}
                            onClick={() => setRoomsCount(Math.max(1, roomsCount - 1))}
                          >
                            -
                          </button>
                          <span>{roomsCount}</span>
                          <button
                            type="button"
                            disabled={roomsCount >= villa.bedrooms}
                            onClick={() => setRoomsCount(roomsCount + 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="guest-done-btn"
                        onClick={() => setIsGuestPickerOpen(false)}
                      >
                        Apply
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* DINING & MEAL PREFERENCE SELECTOR */}
              {(!isSoulstone || !soulstoneQuote || nights > foodIncludedNights) && <div className="meal-plan-selector-box">
                <div className="meal-plan-label">
                  <Utensils size={13} /> DINING &amp; MEAL PREFERENCE
                </div>
                <div className="meal-options-grid">
                  <button
                    type="button"
                    className={`meal-option-card ${mealOption === 'with-food' ? 'selected' : ''}`}
                    aria-pressed={mealOption === 'with-food'}
                    onClick={() => setMealOption('with-food')}
                  >
                    <div className="meal-card-top">
                      <div className="meal-card-title-wrap">
                        <Utensils size={16} className="meal-icon" />
                        <strong>With Food</strong>
                      </div>
                      <span className="meal-price-badge">{isAashray ? 'XXX / guest / night' : isSoulstone ? `+₹${formatINR(soulstoneRates.foodPerGuest)} / guest / stay` : '+₹2,500 / guest / night'}</span>
                    </div>
                    <p className="meal-card-desc">
                      {isAashray ? 'Meal packages require at least eight guests.' : isSoulstone ? 'Add food for your group for the stay.' : 'All meals included: organic breakfast spread, royal thali lunch, evening high tea & multi-course dinner prepared fresh by your dedicated in-house private chef.'}
                    </p>
                    <div className="meal-card-radio">
                      <span className={`custom-radio ${mealOption === 'with-food' ? 'checked' : ''}`} />
                      <span>{mealOption === 'with-food' ? (isSoulstone && !soulstoneQuote ? 'Selected' : `Selected (+₹${formatINR(mealTotal)})`) : (isSoulstone ? 'Select With Food' : 'Select Gourmet Dining Plan')}</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={`meal-option-card ${mealOption === 'without-food' ? 'selected' : ''}`}
                    aria-pressed={mealOption === 'without-food'}
                    onClick={() => setMealOption('without-food')}
                  >
                    <div className="meal-card-top">
                      <div className="meal-card-title-wrap">
                        <Coffee size={16} className="meal-icon" />
                        <strong>Without Food (Villa Only)</strong>
                      </div>
                      <span className="meal-price-badge free">{isAashray ? 'XXX' : 'Included (₹0)'}</span>
                    </div>
                    <p className="meal-card-desc">
                      {isAashray ? 'Villa stay only. The kitchen is available for light preparation.' : isSoulstone ? 'Villa accommodation with access to the equipped kitchen.' : 'Villa accommodation only. Self-catering kitchen access or order bespoke dishes a la carte on arrival.'}
                    </p>
                    <div className="meal-card-radio">
                      <span className={`custom-radio ${mealOption === 'without-food' ? 'checked' : ''}`} />
                      <span>{mealOption === 'without-food' ? 'Selected (No Meal Charge)' : 'Select Villa Stay Only'}</span>
                    </div>
                  </button>
                </div>
              </div>}

              {/* TRANSPARENT PRICE BREAKDOWN */}
              {(!isSoulstone || soulstoneQuote) && <div className="prop-price-breakdown" aria-live="polite">
                <div className="p-row">
                  <span>
                    {isSoulstone ? `Villa stay (${nights} ${nights === 1 ? 'night' : 'nights'})` : `Villa Stay (${villa.currency}${(isAashray ? 'XXX' : formatINR(displayRate))} × ${nights} nights)`}
                  </span>
                  <span>
                    {displayPrice(staySubtotal)}
                  </span>
                </div>
                {isSoulstone && foodIncludedNights > 0 && <div className="p-row"><span>Food on 31 December</span><span>Included</span></div>}
                {isSoulstone && mealTotal > 0 && <div className="p-row"><span>Food add-on</span><span>{villa.currency}{formatINR(mealTotal)}</span></div>}
                {isSoulstone && mealOption === 'without-food' && foodIncludedNights === 0 && <div className="p-row"><span>Dining Plan: Villa Only</span><span>₹0</span></div>}
                {!isSoulstone && (mealOption === 'with-food' ? (
                  <div className="p-row meal-highlight-row">
                    <span>
                      {isAashray ? 'Meal package' : 'Royal Gourmet Dining'} ({totalGuests} guests × {nights} nights)
                    </span>
                    <span className="text-forest">
                      {displayPrice(mealTotal)}
                    </span>
                  </div>
                ) : (
                  <div className="p-row">
                    <span>Dining Plan: Villa Only (No Meals)</span>
                    <span>{isAashray ? 'XXX' : '₹0'}</span>
                  </div>
                ))}
                {!isSoulstone && <><div className="p-row">
                  <span>Cleaning &amp; villa sanitization</span>
                  <span>
                    {displayPrice(cleaningFee)}
                  </span>
                </div>
                <div className="p-row">
                  <span>Bookstay concierge service (5%)</span>
                  <span>
                    {displayPrice(serviceFee)}
                  </span>
                </div></>}
                <div className="p-divider" />
                <div className="p-row p-total">
                  <strong>Total Amount (INR)</strong>
                  <strong>
                    {displayPrice(totalPrice)}
                  </strong>
                </div>
              </div>}

              {/* PROMINENT CONFIRM RESERVATION BUTTON */}
              {bookingError && <p role={needsDates ? undefined : 'alert'} className="cancellation-badge">{bookingError}</p>}
              <button
                type="button"
                className="prop-confirm-reservation-btn"
                disabled
                id="confirm-reservation-btn"
              >
                <CalendarCheck size={18} />
                <span>Online booking unavailable</span>
              </button>

              {!isSoulstone && <p className="cancellation-badge">
                <CheckCircle2 size={14} color="#16a34a" /> {isAashray ? 'The 50% advance is non-refundable.' : 'Free cancellation up to 7 days before arrival'}
              </p>}
            </div>}
          </div>
        </div>
      </main>

      {/* FULLSCREEN PHOTO LIGHTBOX */}
      {isGalleryOpen && (
        <div className="lightbox-backdrop" onClick={() => setIsGalleryOpen(false)}>
          <div className="lightbox-container" role="dialog" aria-label={`${villa.name} photo gallery`} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              ref={closeGalleryRef}
              className="lightbox-close-btn"
              onClick={() => setIsGalleryOpen(false)}
              aria-label="Close photo gallery"
            >
              <X size={24} />
            </button>

            <div className="lightbox-main-img-wrap">
              <img
                src={galleryList[activeGalleryIndex]}
                alt={`${villa.name} photo ${activeGalleryIndex + 1}`}
                className="lightbox-img"
              />

              <button
                type="button"
                className="lightbox-nav-btn prev"
                aria-label="Previous photo"
                onClick={() =>
                  setActiveGalleryIndex(
                    (activeGalleryIndex - 1 + galleryList.length) % galleryList.length
                  )
                }
              >
                <ChevronLeft size={28} />
              </button>
              <button
                type="button"
                className="lightbox-nav-btn next"
                aria-label="Next photo"
                onClick={() =>
                  setActiveGalleryIndex((activeGalleryIndex + 1) % galleryList.length)
                }
              >
                <ChevronRight size={28} />
              </button>
            </div>

            <div className="lightbox-thumbs">
              {galleryList.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  className={`lightbox-thumb-btn ${i === activeGalleryIndex ? 'active' : ''}`}
                  aria-current={i === activeGalleryIndex ? 'true' : undefined}
                  onClick={() => setActiveGalleryIndex(i)}
                >
                  <img src={img} alt={`Photo ${i + 1}`} loading="lazy" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* RESERVATION CONFIRMATION SUCCESS MODAL */}
      {bookingSuccessModal && (
        <div className="modal-backdrop" onClick={() => setBookingSuccessModal(false)}>
          <div className="reservation-modal success-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setBookingSuccessModal(false)}
              aria-label="Close confirmation"
            >
              <X size={20} />
            </button>

            <div className="booking-success-view">
              <div className="success-icon-badge">
                <Check size={36} />
              </div>
              <h2>Reservation Confirmed!</h2>
              <p className="success-subtitle">
                Your luxury stay at <strong>{villa.name}</strong> has been secured.
              </p>

              <div className="booking-confirmation-details">
                <div className="conf-row">
                  <span>Booking Reference</span>
                  <strong className="ref-code">{lastBookingRef}</strong>
                </div>
                <div className="conf-row">
                  <span>Dates</span>
                  <strong>
                    {checkIn ? format(checkIn, 'dd MMM yyyy') : 'Flexible'} –{' '}
                    {checkOut ? format(checkOut, 'dd MMM yyyy') : 'Flexible'} ({nights} nights)
                  </strong>
                </div>
                <div className="conf-row">
                  <span>Guests</span>
                  <strong>
                    {totalGuests} {totalGuests === 1 ? 'Guest' : 'Guests'} ({adults} Adults
                    {childrenCount > 0 ? `, ${childrenCount} Children` : ''})
                  </strong>
                </div>
                <div className="conf-row">
                  <span>Dining Plan</span>
                  <strong className={mealOption === 'with-food' ? 'text-forest' : ''}>
                    {mealOption === 'with-food' ? 'Royal Gourmet Meals & Private Chef' : 'Villa Stay Only (No Meals)'}
                  </strong>
                </div>
                <div className="conf-row">
                  <span>Total Amount Paid</span>
                  <strong>
                    {villa.currency}
                    {formatINR(totalPrice)}
                  </strong>
                </div>
              </div>

              <p className="concierge-note">
                <CalendarCheck size={14} /> Our dedicated Bookstay concierge will contact you 48 hours prior to check-in with private arrival arrangements and local airport transfers.
              </p>

              <div className="success-actions-row">
                <Link
                  href={`/booking/${lastBookingId}`}
                  className="modal-primary-btn invoice-btn"
                  target="_blank"
                >
                  <FileText size={16} /> View Tax Invoice &amp; Details
                </Link>
                <Link href="/stays" className="modal-outline-btn">
                  Back to All Stays
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE STICKY BOTTOM RESERVATION BAR */}
      {displayRate !== null && <div className="mobile-sticky-bar">
        <div>
          <span className="mob-rate">
            {isSoulstone && !soulstoneQuote && <span>From </span>}
            {displayPrice(soulstoneQuote ? totalPrice : displayRate)} <span>{soulstoneQuote ? 'total' : '/ night'}</span>
          </span>
          <span className="mob-nights">
            {needsDates ? 'Choose dates for the total' : <>{nights} {nights === 1 ? 'night' : 'nights'}{!isSoulstone && ` · ${displayPrice(totalPrice)} total`}</>}
          </span>
        </div>
        <button
          type="button"
          className="mob-reserve-btn"
          disabled
        >
          Online booking unavailable
        </button>
      </div>}
    </div>
  );
}

function AashraySections({ villa }: { villa: Villa }) {
  const photo = destinationPhotos.Lonavala;
  const places = [
    { name: 'Lohagad Fort', detail: 'Hill fort', Icon: Compass },
    { name: 'Karla & Bhaja Caves', detail: 'Rock-cut caves', Icon: MapPin },
    { name: 'Pawna Lake', detail: 'Lakeside views', Icon: Waves },
  ];

  return <div className="aashray-details">
    <div className="prop-specs-bar">
      <div className="spec-card"><BedDouble size={20} aria-hidden="true" /><div><strong>{villa.bedrooms} Bedrooms</strong><span>Air-conditioned rooms</span></div></div>
      <div className="spec-card"><Users size={20} aria-hidden="true" /><div><strong>Up to {villa.maxGuests} Guests</strong><span>Shared living room</span></div></div>
      <div className="spec-card"><Bath size={20} aria-hidden="true" /><div><strong>{villa.bathrooms} Bathrooms</strong><span>Attached to the bedrooms</span></div></div>
    </div>
    <section className="prop-section-box aashray-overview">
      <h2 className="section-title">About this Luxury Estate</h2>
      <p className="prop-description-text">{villa.description}</p>
    </section>
    <section className="prop-section-box">
      <h2 className="section-title"><CheckCircle2 aria-hidden="true" /> Amenities</h2>
      <ul className="amenities-grid aashray-amenities">
        {villa.amenities.map(item => (
          <li className="amenity-card" key={item.label}>
            <span className="amenity-icon-box" aria-hidden="true"><AmenityIcon name={item.icon} /></span>
            <div>
              <h3 className="amenity-title">{item.label}</h3>
              <p className="amenity-desc">{item.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
    <section className="prop-section-box">
      <h2 className="section-title"><BedDouble aria-hidden="true" /> Sleeping Arrangement</h2>
      <p><strong>Four air-conditioned bedrooms</strong>, each with a private attached bathroom. The villa sleeps <strong>10 to 12 guests</strong>. Confirm bed sizes and any extra bedding before booking.</p>
    </section>
    <section className="prop-section-box">
      <h2 className="section-title"><FileText aria-hidden="true" /> Policies</h2>
      <ul className="aashray-policies">
        {villa.houseRules.map(rule => {
          const separator = rule.indexOf(': ');
          if (separator < 0) return <li key={rule}>{rule}</li>;
          const title = rule.slice(0, separator);
          const detail = rule.slice(separator + 2);
          return <li key={rule}>
            <strong>{title}</strong>
            <p>{detail.split(/(1:30 PM|11:00 AM|11:00 PM|50% advance|non-refundable|₹5,000 security deposit|₹500 per night)/g)
              .map((part, index) => index % 2 === 1 ? <strong key={index}>{part}</strong> : part)}</p>
          </li>;
        })}
      </ul>
    </section>
    <section className="prop-section-box aashray-explore">
      <h2 className="section-title"><Compass aria-hidden="true" /> Explore Lonavala</h2>
      <div className="aashray-explore-layout">
        <figure>
          <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
          <figcaption><a href={photo.source}>{photo.author}</a> · <a href={photo.licenseUrl}>{photo.license}</a> · Cropped for display</figcaption>
        </figure>
        <ul className="aashray-explore-places">
          {places.map(({ name, detail, Icon }) => <li key={name}>
            <span className="aashray-explore-icon"><Icon size={19} aria-hidden="true" /></span>
            <div><strong>{name}</strong><p>{detail}</p></div>
          </li>)}
        </ul>
      </div>
    </section>
    <section className="prop-section-box">
      <h2 className="section-title"><Star aria-hidden="true" /> Reviews</h2>
      <p className="aashray-note">No guest reviews yet.</p>
    </section>
  </div>;
}
