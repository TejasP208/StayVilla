'use client';

import { Suspense, useEffect, useMemo, useState, type MouseEvent } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { addDays, differenceInCalendarDays, format, isValid, parseISO } from 'date-fns';
import { ArrowLeft, ArrowRight, Bath, BedDouble, CalendarDays, ChevronDown, MapPin, Search, Star, Users } from 'lucide-react';
import type { LatLngBounds } from 'leaflet';
import { BookstayLogo } from '@/components/BookstayLogo';
import { allVillas, formatINR, popularDestinations, isMaharashtraVilla, soulstoneVillaId } from '@/lib/villas';
import { priceSoulstoneStay } from '@/lib/soulstone-pricing';
import { getEffectiveVillas } from '@/lib/admin-store';
import { compactMapMedia, mapPreviews } from '@/lib/stay-map-previews';
import { filterSearchVillas, readVillaSearch, searchParams, searchValidation } from '@/lib/villa-search';
import styles from './VillaSearchMap.module.css';

const VillaSearchMap = dynamic(() => import('./VillaSearchMap'), {
  ssr: false,
  loading: () => <div className={styles.map} role="status"><p className={styles.loading}>Loading map…</p></div>,
});

function preventDateSegmentSelection(event: MouseEvent<HTMLInputElement>) {
  if (event.button === 0 && typeof event.currentTarget.showPicker === 'function') {
    event.preventDefault();
  }
}

function openDatePicker(event: MouseEvent<HTMLInputElement>) {
  try {
    event.currentTarget.showPicker?.();
  } catch {
    event.currentTarget.focus();
  }
}

function SearchResults({ featured = false, search }: { featured?: boolean; search: string }) {
  const query = useMemo(() => readVillaSearch(new URLSearchParams(search)), [search]);
  const today = format(new Date(), 'yyyy-MM-dd');
  const [checkIn, setCheckIn] = useState(query.checkIn >= today && isValid(parseISO(query.checkIn)) ? query.checkIn : '');
  const [dateNotice, setDateNotice] = useState('');
  const earliestCheckout = checkIn && isValid(parseISO(checkIn)) ? format(addDays(parseISO(checkIn), 1), 'yyyy-MM-dd') : '';
  const [checkOut, setCheckOut] = useState(
    checkIn && query.checkOut > checkIn && isValid(parseISO(query.checkOut)) ? query.checkOut : ''
  );
  const hasDates = Boolean(query.checkIn && query.checkOut);
  const validation = featured || (!query.checkIn && !query.checkOut) ? null : searchValidation(query);
  const [villas, setVillas] = useState(allVillas);
  const [sort, setSort] = useState('recommended');
  const [area, setArea] = useState<LatLngBounds | null>(null);
  const [mapRevision, setMapRevision] = useState(0);
  useEffect(() => {
    const update = () => setVillas(getEffectiveVillas());
    update();
    window.addEventListener('bookstay-villas-updated', update);
    window.addEventListener('storage', update);
    return () => { window.removeEventListener('bookstay-villas-updated', update); window.removeEventListener('storage', update); };
  }, []);
  const initialMatches = useMemo(() => {
    if (validation) return [];
    return featured ? villas.filter(isMaharashtraVilla) : filterSearchVillas(villas, query);
  }, [villas, query, validation, featured]);
  const areaMatches = useMemo(() => area
    ? filterSearchVillas(villas, { ...query, location: '' }).filter(({ latitude, longitude }) =>
      Number.isFinite(latitude) && Number.isFinite(longitude) && area.contains([latitude, longitude]))
    : initialMatches, [area, villas, query, initialMatches]);
  const matches = useMemo(() => {
    const result = [...areaMatches];
    if (sort === 'price-low') result.sort((a, b) => (a.pricePerNight ?? Infinity) - (b.pricePerNight ?? Infinity));
    if (sort === 'price-high') result.sort((a, b) => (b.pricePerNight ?? -Infinity) - (a.pricePerNight ?? -Infinity));
    if (sort === 'rating') result.sort((a, b) => Number(b.rating) - Number(a.rating));
    return result;
  }, [areaMatches, sort]);
  const nights = validation || !hasDates ? 0 : differenceInCalendarDays(parseISO(query.checkOut), parseISO(query.checkIn));
  const propertyQuery = featured ? '' : searchParams(query).toString();
  const mapPreview = !featured && !validation && (query.location
    ? mapPreviews.find(({ destination }) => destination.toLowerCase() === query.location.toLowerCase())
    : mapPreviews[0]);

  return <div className="results-page">
    <header className="prop-navbar"><div className="prop-navbar-inner">
      <div className="prop-nav-left"><Link href="/" className="prop-back-link"><ArrowLeft size={14} /><span>Home</span></Link></div>
      <Link href="/" className="prop-brand" aria-label="Bookstay home"><BookstayLogo variant="dark" height={64} /></Link>
    </div></header>
    <main className={`results-main ${featured ? '' : styles.main}`}>
      {mapPreview && <>
        <link rel="preload" as="image" type="image/avif" href={mapPreview.compact.image} media={compactMapMedia} />
        <link rel="preload" as="image" href={mapPreview.image} media={`not all and ${compactMapMedia}`} />
      </>}
      {featured && <div className="results-heading">
        <h1>Featured stays</h1>
      </div>}
      {featured && <Link href="/search" className="outline-link featured-search-link"><Search size={16} /> Search by dates and guests</Link>}
      {!featured && <details className={`results-edit ${styles.searchEdit}`} open={!!validation || !hasDates}>
        <summary className={styles.summary}>
          <span className={styles.destinationIcon}><MapPin size={20} aria-hidden="true" /></span>
          <span className={styles.searchText}>
            <strong>{query.location || 'Maharashtra'}</strong>
            <span className={styles.tripDetails}>
              {hasDates && !validation && <span><CalendarDays size={14} aria-hidden="true" />{format(parseISO(query.checkIn), 'd MMM')} – {format(parseISO(query.checkOut), 'd MMM yyyy')}</span>}
              <span><Users size={14} aria-hidden="true" />{query.adults + query.children} {query.adults + query.children === 1 ? 'guest' : 'guests'}{query.infants > 0 ? ' · ' + query.infants + (query.infants === 1 ? ' infant' : ' infants') : ''}</span>
            </span>
          </span>
          <span className={styles.modify}>Edit search <ChevronDown size={16} aria-hidden="true" /></span>
        </summary>
        <form action="/search" method="get" className="results-search-form">
          <label className="results-location">
            Destination
            <select name="location" key={query.location} defaultValue={query.location}>
              <option value="">Anywhere in Maharashtra</option>
              {Array.from(new Set([
                ...popularDestinations,
                ...villas.filter(isMaharashtraVilla).map(villa => villa.region.trim()).filter(Boolean),
                ...(query.location ? [query.location] : []),
              ])).map(name => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <label>Check in
            <input type="date" onMouseDown={preventDateSegmentSelection} onClick={openDatePicker} name="checkIn" value={checkIn} min={today} required={Boolean(checkOut)}
              onChange={event => {
                const next = event.target.value;
                setCheckIn(next);
                const checkoutCleared = Boolean(checkOut) && (!next || checkOut <= next);
                if (checkoutCleared) setCheckOut('');
                setDateNotice(checkoutCleared && next ? 'Check-out was cleared. Select a date after check-in.' : '');
              }} />
          </label>
          <label>Check out
            <input type="date" onMouseDown={preventDateSegmentSelection} onClick={openDatePicker} name="checkOut" value={checkOut} min={earliestCheckout}
              disabled={!earliestCheckout} required={Boolean(checkIn)}
              aria-describedby="results-date-note"
              onChange={event => {
                const next = event.target.value;
                const invalid = Boolean(next) && next < earliestCheckout;
                setCheckOut(invalid ? '' : next);
                setDateNotice(invalid ? 'Check-out must be after check-in.' : '');
              }} />
          </label>
          <label>Adults<input type="number" name="adults" defaultValue={query.adults} min={1} max={50} required /></label>
          <label>Children<input type="number" name="children" defaultValue={query.children} min={0} max={50} required /></label>
          <label>Infants<input type="number" name="infants" defaultValue={query.infants} min={0} max={10} required /></label>
          <label>Bedrooms<input type="number" name="rooms" defaultValue={query.rooms} min={1} max={20} required /></label>
          <div className="results-search-actions">
            <p id="results-date-note" role="status">{dateNotice || (checkIn ? 'Check-out must be after check-in.' : 'Add dates to see a trip total.')}</p>
            <button type="submit" className="modal-primary-btn results-update-button"><Search size={16} aria-hidden="true" /> Update search</button>
          </div>
        </form>
      </details>}
      {validation ? <div className="results-empty" role="alert"><h2>Check your travel dates</h2><p>{validation}</p></div> : <div className={featured ? undefined : styles.layout}>
        {!featured && <VillaSearchMap key={mapRevision} initialVillas={initialMatches} villas={areaMatches} propertyQuery={propertyQuery} onSearchArea={setArea} />}
        <section className={featured ? undefined : styles.resultsPanel} aria-label={featured ? 'Featured stays' : 'Search results'}>
        <div className={`results-toolbar ${featured ? '' : styles.toolbar}`}>
          {featured ? <p aria-live="polite"><strong>{matches.length}</strong> {matches.length === 1 ? 'featured stay' : 'featured stays'}</p>
            : <h1 aria-live="polite">{matches.length} {matches.length === 1 ? 'stay' : 'stays'}{area ? ' in this area' : ''}</h1>}
          {matches.length > 1 && <label htmlFor="result-sort">Sort by<select id="result-sort" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Highest rated</option></select></label>}
        </div>
        {area && <button className={styles.clearArea} type="button" onClick={() => {
          setArea(null);
          setMapRevision((revision) => revision + 1);
        }}>Back to original search area</button>}
        {matches.length ? <div className={`villa-grid results-grid ${featured ? (matches.length === 1 ? 'results-grid-single' : '') : styles.cards}`}>{matches.map((villa) => {
          const href = '/property/' + encodeURIComponent(villa.id) + (propertyQuery ? '?' + propertyQuery : '');
          const rate = villa.pricePerNight;
          const isSoulstone = villa.id === soulstoneVillaId;
          const quote = isSoulstone && rate !== null && !featured && nights > 0
            ? priceSoulstoneStay(parseISO(query.checkIn), parseISO(query.checkOut), rate, query.adults + query.children, false)
            : null;
          return <article className="villa-card" key={villa.id}>
            <Link href={href} className="villa-image-wrap results-image" aria-label={'View ' + villa.name}><img src={villa.image} alt={villa.name} loading="lazy" onError={(event) => { if (!event.currentTarget.src.endsWith('/hero-villa.jpg')) event.currentTarget.src = '/hero-villa.jpg'; }} /><span className="villa-tag">{villa.tag}</span></Link>
            <div className="villa-info"><div><h2><Link href={href}>{villa.name}</Link></h2><p><MapPin size={14} /> {villa.location}</p>{featured && matches.length === 1 && <p className="results-villa-description">{villa.description}</p>}</div>{villa.rating && <div className="rating"><Star size={14} fill="currentColor" />{villa.rating}</div>}</div>
            <div className="villa-features"><span><BedDouble size={14} />{villa.bedrooms} bedrooms</span><span><Bath size={14} />{villa.bathrooms} bathrooms</span>{villa.maxGuests !== null && <span><Users size={14} />Up to {villa.maxGuests} guests</span>}</div>
            <div className="villa-meta">
              {rate === null ? <span className="results-subtotal">Rates coming soon</span> : isSoulstone && !quote ? <span className="results-subtotal">Choose dates to see the total</span> : <div className="pricing-block">
                <div className="rate-per-night"><strong>{villa.currency}{formatINR(quote?.staySubtotal ?? rate)}</strong><span>{quote ? ` total for ${nights} ${nights === 1 ? 'night' : 'nights'}` : ' / night'}</span></div>
                {quote && quote.foodIncludedNights > 0 && <span className="results-subtotal">Food included on 31 December</span>}
                {!featured && !quote && nights > 0 && <span className="results-subtotal">{villa.currency}{formatINR(rate * nights)} for {nights} nights · fees extra</span>}
              </div>}
              <Link className="reserve-card-btn" href={href}>View stay <ArrowRight size={14} /></Link>
            </div>
          </article>;
        })}</div> : <div className="results-empty"><MapPin size={32} /><h2>{area ? 'No stays in this area' : 'No stays match this search'}</h2><p>{area ? 'Pan or zoom out on the map to search a wider area.' : 'Try another destination, fewer guests or fewer bedrooms.'}</p><Link className="outline-link" href={'/search?' + searchParams({...query, location:'', adults:2, children:0, infants:0, rooms:1}).toString()}>Show all stays <ArrowRight size={16} /></Link></div>}
        </section>
      </div>}
    </main>
  </div>;
}

export function VillaResultsPage({ featured = false }: { featured?: boolean }) {
  return <Suspense fallback={null}><SearchResultsRoute featured={featured} /></Suspense>;
}

function SearchResultsRoute({ featured }: { featured: boolean }) {
  const search = useSearchParams().toString();
  return <SearchResults key={search} search={search} featured={featured} />;
}
