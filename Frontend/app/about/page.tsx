import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, MapPin, Home, Compass, Users } from 'lucide-react';
import { BookstayLogo } from '@/components/BookstayLogo';
import { ScrollEffects } from '@/components/ScrollEffects';
import { popularDestinations } from '@/lib/villas';

export const metadata: Metadata = {
  title: 'Our Story | Bookstay Maharashtra',
  description: 'Discover Bookstay: villa getaways and local discoveries across Maharashtra, from the Sahyadris to the Konkan coast.',
};

export default function AboutPage() {
  return <div className="site-shell story-page">
    <ScrollEffects />
    <header className="prop-navbar"><div className="prop-navbar-inner">
      <div className="prop-nav-left"><Link href="/" className="prop-back-link"><ArrowLeft size={14} />Home</Link></div>
      <Link href="/" className="prop-brand" aria-label="Bookstay home"><BookstayLogo variant="dark" height={64} /></Link>
      <div className="prop-nav-right"><Link href="/villas" className="prop-action-btn">Featured Villas</Link></div>
    </div></header>
    <main className="story-main">
      <section className="story-intro">
        <div className="story-copy story-reveal">
          <p className="eyebrow">Our story · Rooted in Maharashtra</p>
          <h1>A little closer.<br /><em>A little more memorable.</em></h1>
          <p className="story-lead">A change of pace can be closer than you think. Bookstay brings Maharashtra villa stays and local discoveries together, so a short break can feel like a real getaway.</p>
          <Link href="/villas" className="outline-link">Explore our villas <ArrowRight size={16} /></Link>
        </div>
        <figure className="story-image story-reveal"><img src="/hero-villa.jpg" alt="A welcoming villa and private swimming pool at dusk" /><figcaption>Space to slow down. Time to reconnect.</figcaption></figure>
      </section>
      <section className="story-purpose story-reveal">
        <p className="eyebrow">Why Bookstay</p>
        <h2>More than a place to stay.<br /><em>A base for discovering more.</em></h2>
        <p>We want to make it easier to find a villa that suits your plans, whether that means a quiet couple of days, time with family or a weekend with friends. Choose your destination, compare your options and make the stay your own.</p>
        <p>For now, our focus is Maharashtra. From hill-station mornings in the Sahyadris to relaxed breaks along the Konkan coast, we are building around places you can enjoy at your own pace.</p>
      </section>
      <section className="story-values" aria-label="What matters to Bookstay">
        <article className="story-value story-reveal"><Home size={24} /><h3>Room to be together</h3><p>Villa stays with space for shared meals, unhurried mornings and time away from the everyday.</p></article>
        <article className="story-value story-reveal"><Compass size={24} /><h3>Local discoveries</h3><p>Stay close to Maharashtra’s forts, caves, hill landscapes and coastal towns, with sightseeing ideas to help shape your trip.</p></article>
        <article className="story-value story-reveal"><Users size={24} /><h3>A stay that suits you</h3><p>Search by destination, dates, guests and bedrooms, then explore the property details before choosing your getaway.</p></article>
      </section>
      <section className="story-destinations story-reveal">
        <div><p className="eyebrow">Where we are starting</p><h2>One state.<br /><em>So many ways to get away.</em></h2><p>Explore the Maharashtra destinations at the heart of our villa collection.</p></div>
        <div className="story-destination-links">{popularDestinations.map((destination) => <Link href={'/search?location=' + encodeURIComponent(destination)} key={destination}><span><MapPin size={16} />{destination}</span><ArrowRight size={16} /></Link>)}</div>
      </section>
      <section className="story-closing story-reveal"><p className="eyebrow">Make your next break a Bookstay</p><h2>Your Maharashtra getaway<br /><em>starts here.</em></h2><Link href="/villas" className="modal-primary-btn">Discover featured villas <ArrowRight size={16} /></Link><Link href="/sightseeing" className="text-link">Explore local sightseeing <ArrowRight size={16} /></Link></section>
    </main>
    <footer className="story-footer"><span>© 2026 Bookstay. Maharashtra getaways.</span><Link href="/">Back to home <ArrowRight size={14} /></Link></footer>
  </div>;
}
