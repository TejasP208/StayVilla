'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { differenceInCalendarDays, parseISO } from 'date-fns';
import { ArrowLeft, ArrowRight, Bath, BedDouble, MapPin, Search, Star, Users } from 'lucide-react';
import type { LatLngBounds } from 'leaflet';
import { BookstayLogo } from '@/components/BookstayLogo';
import { allVillas, formatINR, isMaharashtraVilla, soulstoneVillaId } from '@/lib/villas';
import { getSoulstoneStartingNightlyRate, priceSoulstoneStay } from '@/lib/soulstone-pricing';
import { getEffectiveVillas } from '@/lib/admin-store';
import { compactMapMedia, mapPreviews } from '@/lib/stay-map-previews';
import { filterSearchVillas, readVillaSearch, searchParams, searchValidation } from '@/lib/villa-search';
import styles from './VillaSearchMap.module.css';

const VillaSearchMap = dynamic(() => import('./VillaSearchMap'), {
  ssr: false,
  loading: () => <div className={styles.map} role="status"><p className={styles.loading}>Loading map…</p></div>,
});

function SearchResults({ featured = false, search }: { featured?: boolean; search: string }) {
  const query = useMemo(() => readVillaSearch(new URLSearchParams(search)), [search]);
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
    return featured ? villas.filter(isMaharashtraVilla) : filterSearchVillas(villas, query);
  }, [villas, query, featured]);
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
  const propertyParams = searchParams(query);
  if (!hasDates || searchValidation(query)) {
    propertyParams.delete('checkIn');
    propertyParams.delete('checkOut');
  }
  const propertyQuery = search ? propertyParams.toString() : '';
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

      <div className={featured ? undefined : styles.layout}>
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
        {matches.length ? <div className={featured ? 'villa-grid results-grid' : `villa-grid results-grid ${styles.cards}`}>{matches.map((villa) => {
          const href = '/property/' + encodeURIComponent(villa.id) + (propertyQuery ? '?' + propertyQuery : '');
          const rate = villa.pricePerNight;
          const isSoulstone = villa.id === soulstoneVillaId;
          const displayRate = isSoulstone && rate !== null ? getSoulstoneStartingNightlyRate(rate) : rate;
          const quote = isSoulstone && rate !== null && !featured && nights > 0
            ? priceSoulstoneStay(parseISO(query.checkIn), parseISO(query.checkOut), rate, query.adults + query.children, false)
            : null;
          return <article className="villa-card" key={villa.id}>
            <Link href={href} className="villa-image-wrap results-image" aria-label={'View ' + villa.name}>
              <img src={villa.image} alt={villa.name} loading="lazy" onError={(event) => { if (!event.currentTarget.src.endsWith('/hero-villa.jpg')) event.currentTarget.src = '/hero-villa.jpg'; }} />
              <span className="villa-tag">{villa.tag}</span>
            </Link>
            <div className="villa-info"><div><h2><Link href={href}>{villa.name}</Link></h2><p><MapPin size={14} /> {villa.location}</p></div>{villa.rating && <div className="rating"><Star size={14} fill="currentColor" />{villa.rating}</div>}</div>
            <div className="villa-features"><span><BedDouble size={14} />{villa.bedrooms} bedrooms</span><span><Bath size={14} />{villa.bathrooms} bathrooms</span>{villa.maxGuests !== null && <span><Users size={14} />Up to {villa.maxGuests} guests</span>}</div>
            <div className="villa-meta">
              {displayRate === null || displayRate === 0 ? <span className="results-subtotal">Rates coming soon</span> : <div className="pricing-block">
                <div className="rate-per-night">{isSoulstone && !quote && <span>From </span>}<strong>{villa.currency}{formatINR(quote?.staySubtotal ?? displayRate)}</strong><span>{quote ? ` total for ${nights} ${nights === 1 ? 'night' : 'nights'}` : ' / night'}</span></div>
                {quote && quote.foodIncludedNights > 0 && <span className="results-subtotal">Food included on 31 December</span>}
                {!featured && !quote && nights > 0 && <span className="results-subtotal">{villa.currency}{formatINR(displayRate * nights)} for {nights} nights · fees extra</span>}
              </div>}
              <Link href={href} className="reserve-card-btn">View stay <ArrowRight size={14} /></Link>
            </div>
          </article>;
        })}</div> : <div className="results-empty"><MapPin size={32} /><h2>{villas.length === 0 ? 'No stays are listed yet' : area ? 'No stays in this area' : 'No stays match this search'}</h2><p>{villas.length === 0 ? 'Check back when new stays are added.' : area ? 'Pan or zoom out on the map to search a wider area.' : 'Try another destination, fewer guests or fewer bedrooms.'}</p><Link className="outline-link" href={'/search?' + searchParams({...query, location:'', adults:2, children:0, infants:0, rooms:1}).toString()}>Show all stays <ArrowRight size={16} /></Link></div>}
        </section>
      </div>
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
