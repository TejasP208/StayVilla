'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import { ArrowLeft, ArrowRight, BedDouble, MapPin, Search, Star, Users } from 'lucide-react';
import { BookstayLogo } from '@/components/BookstayLogo';
import { allVillas, formatINR, popularDestinations, isMaharashtraVilla } from '@/lib/villas';
import { getEffectiveVillas } from '@/lib/admin-store';
import { filterSearchVillas, readVillaSearch, searchParams, searchValidation } from '@/lib/villa-search';

function SearchResults({ featured = false }: { featured?: boolean }) {
  const params = useSearchParams();
  const query = useMemo(() => readVillaSearch(params), [params]);
  const validation = featured ? null : searchValidation(query);
  const [villas, setVillas] = useState(allVillas);
  const [sort, setSort] = useState('recommended');
  useEffect(() => {
    const update = () => setVillas(getEffectiveVillas());
    update();
    window.addEventListener('bookstay-villas-updated', update);
    window.addEventListener('storage', update);
    return () => { window.removeEventListener('bookstay-villas-updated', update); window.removeEventListener('storage', update); };
  }, []);
  const matches = useMemo(() => {
    if (validation) return [];
    const result = featured ? villas.filter(isMaharashtraVilla) : filterSearchVillas(villas, query);
    if (sort === 'price-low') result.sort((a, b) => a.pricePerNight - b.pricePerNight);
    if (sort === 'price-high') result.sort((a, b) => b.pricePerNight - a.pricePerNight);
    if (sort === 'rating') result.sort((a, b) => Number(b.rating) - Number(a.rating));
    return result;
  }, [villas, query, sort, validation, featured]);
  const nights = validation ? 0 : differenceInCalendarDays(parseISO(query.checkOut), parseISO(query.checkIn));
  const propertyQuery = featured ? '' : searchParams(query).toString();

  return <div className="results-page">
    <header className="prop-navbar"><div className="prop-navbar-inner">
      <div className="prop-nav-left"><Link href="/" className="prop-back-link"><ArrowLeft size={14} /><span>Home</span></Link></div>
      <Link href="/" className="prop-brand" aria-label="Bookstay home"><BookstayLogo variant="dark" height={64} /></Link>
      <div className="prop-nav-right"><span className="results-region">Maharashtra stays</span></div>
    </div></header>
    <main className="results-main">
      <div className="results-heading"><p className="eyebrow">{featured ? 'The Maharashtra villa collection' : 'Your next Maharashtra getaway'}</p>
        <h1>{featured ? <>Featured <em>villas</em></> : <>Villas in <em>{query.location || 'Maharashtra'}</em></>}</h1>
        {featured && <p>Explore villa getaways in Lonavala, Alibaug, Karjat, Mahabaleshwar and Igatpuri.</p>}
        {!featured && !validation && <p>{format(parseISO(query.checkIn), 'dd MMM yyyy')} – {format(parseISO(query.checkOut), 'dd MMM yyyy')} · {nights} {nights === 1 ? 'night' : 'nights'} · {query.adults + query.children} guests{query.infants > 0 ? ' · ' + query.infants + ' infants' : ''} · {query.rooms} {query.rooms === 1 ? 'bedroom' : 'bedrooms'}</p>}
      </div>
      {featured && <Link href="/search" className="outline-link featured-search-link"><Search size={16} /> Search by dates and guests</Link>}
      {!featured && <details className="results-edit" open={!!validation}>
        <summary>Change your search</summary>
        <form action="/search" method="get" className="results-search-form" key={params.toString()}>
          <label className="results-location">Destination<input name="location" list="results-destinations" defaultValue={query.location} placeholder="Anywhere in Maharashtra" /></label>
          <datalist id="results-destinations">{popularDestinations.map((name) => <option key={name} value={name} />)}</datalist>
          <label>Check in<input type="date" name="checkIn" defaultValue={query.checkIn} min={format(new Date(), 'yyyy-MM-dd')} required /></label>
          <label>Check out<input type="date" name="checkOut" defaultValue={query.checkOut} min={query.checkIn} required /></label>
          <label>Adults<input type="number" name="adults" defaultValue={query.adults} min={1} max={50} required /></label>
          <label>Children<input type="number" name="children" defaultValue={query.children} min={0} max={50} required /></label>
          <label>Infants<input type="number" name="infants" defaultValue={query.infants} min={0} max={10} required /></label>
          <label>Bedrooms<input type="number" name="rooms" defaultValue={query.rooms} min={1} max={20} required /></label>
          <button type="submit" className="modal-primary-btn"><Search size={16} /> Update results</button>
        </form>
      </details>}
      {validation ? <div className="results-empty" role="alert"><h2>Check your travel dates</h2><p>{validation}</p></div> : <>
        <div className="results-toolbar"><p aria-live="polite"><strong>{matches.length}</strong> {featured ? (matches.length === 1 ? 'featured villa' : 'featured villas') : (matches.length === 1 ? 'villa matches your search' : 'villas match your search')}</p>
          <label htmlFor="result-sort">Sort by<select id="result-sort" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Highest rated</option></select></label>
        </div>
        {matches.length ? <div className="villa-grid results-grid">{matches.map((villa) => {
          const href = '/property/' + encodeURIComponent(villa.id) + (propertyQuery ? '?' + propertyQuery : '');
          return <article className="villa-card" key={villa.id}>
            <Link href={href} className="villa-image-wrap results-image" aria-label={'View ' + villa.name}><img src={villa.image} alt={villa.name} loading="lazy" onError={(event) => { if (!event.currentTarget.src.endsWith('/hero-villa.jpg')) event.currentTarget.src = '/hero-villa.jpg'; }} /><span className="villa-tag">{villa.tag}</span></Link>
            <div className="villa-info"><div><h2><Link href={href}>{villa.name}</Link></h2><p><MapPin size={14} /> {villa.location}</p></div><div className="rating"><Star size={14} fill="currentColor" />{villa.rating}</div></div>
            <div className="villa-features"><span><BedDouble size={14} />{villa.bedrooms} bedrooms</span><span><Users size={14} />Up to {villa.maxGuests} guests</span></div>
            <div className="villa-meta"><div className="pricing-block"><div className="rate-per-night"><strong>{villa.currency}{formatINR(villa.pricePerNight)}</strong><span> / night</span></div>{!featured && <span className="results-subtotal">{villa.currency}{formatINR(villa.pricePerNight * nights)} for {nights} nights · fees extra</span>}</div><Link className="reserve-card-btn" href={href}>View stay <ArrowRight size={14} /></Link></div>
          </article>;
        })}</div> : <div className="results-empty"><MapPin size={32} /><h2>No villas match this search</h2><p>Try another destination, fewer guests or fewer bedrooms.</p><Link className="outline-link" href={'/search?' + searchParams({...query, location:'', adults:2, children:0, infants:0, rooms:1}).toString()}>Show all Maharashtra villas <ArrowRight size={16} /></Link></div>}
      </>}
    </main>
  </div>;
}

export function VillaResultsPage({ featured = false }: { featured?: boolean }) {
  return <Suspense fallback={<main className="results-main" aria-live="polite">Loading your villa search…</main>}><SearchResults featured={featured} /></Suspense>;
}
