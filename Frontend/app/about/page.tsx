import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, MapPin, Home, Compass, Users } from 'lucide-react';
import { BookstayLogo } from '@/components/BookstayLogo';
import { ScrollEffects } from '@/components/ScrollEffects';
import { popularDestinations } from '@/lib/villas';

export const metadata: Metadata = {
  title: 'Our Story | Bookstay Maharashtra',
  description: 'Find stays and places to visit across Maharashtra, from the Sahyadris to the Konkan coast.',
};

export default function AboutPage() {
  return <div className="site-shell story-page">
    <ScrollEffects />
    <header className="prop-navbar"><div className="prop-navbar-inner">
      <div className="prop-nav-left"><Link href="/" className="prop-back-link"><ArrowLeft size={14} />Home</Link></div>
      <Link href="/" className="prop-brand" aria-label="Bookstay home"><BookstayLogo variant="dark" height={64} /></Link>
      <div className="prop-nav-right"><Link href="/stays" className="prop-action-btn">Featured Stays</Link></div>
    </div></header>
    <main className="story-main">
      <section className="story-intro">
        <div className="story-copy story-reveal">
          <p className="eyebrow">Our story · Rooted in Maharashtra</p>
          <h1>A little closer.<br /><em>A little more memorable.</em></h1>
          <p className="story-lead">Bookstay helps you find a place to stay and things to do nearby. We’re starting with villas in Maharashtra and plan to add hotels and rooms.</p>
          <Link href="/stays" className="outline-link">Explore stays <ArrowRight size={16} /></Link>
        </div>
        <figure className="story-image story-reveal"><img src="/photos/konkan-guest-room.webp" alt="A guest room with wooden doors opening onto a veranda shaded by palms" width={1120} height={747} /><figcaption>A Konkan-inspired guest room</figcaption></figure>
      </section>
      <section className="story-purpose story-reveal">
        <p className="eyebrow">Why Bookstay</p>
        <h2>More than a place to stay.<br /><em>A base for discovering more.</em></h2>
        <p>We want to make it easier to find a stay that suits your plans, whether that means a quiet couple of days, time with family or a weekend with friends. Choose your destination, compare your options and make the stay your own.</p>
        <p>For now, our focus is Maharashtra. From hill-station mornings in the Sahyadris to relaxed breaks along the Konkan coast, we are building around places you can enjoy at your own pace.</p>
      </section>
      <section className="story-values" aria-label="What matters to Bookstay">
        <article className="story-value story-reveal"><Home size={24} /><h3>Room to be together</h3><p>Villa stays with space for shared meals, unhurried mornings and time away from the everyday.</p></article>
        <article className="story-value story-reveal"><Compass size={24} /><h3>Local discoveries</h3><p>Stay close to Maharashtra’s forts, caves, hill landscapes and coastal towns, with sightseeing ideas to help shape your trip.</p></article>
        <article className="story-value story-reveal"><Users size={24} /><h3>A stay that suits you</h3><p>Search by destination, dates, guests and bedrooms, then explore the property details before choosing your getaway.</p></article>
      </section>
      <section className="story-destinations story-reveal">
        <div><p className="eyebrow">Where we are starting</p><h2>One state.<br /><em>So many ways to get away.</em></h2><p>Explore the Maharashtra destinations in our collection.</p></div>
        <div className="story-destination-links">{popularDestinations.map((destination) => <Link href={'/search?location=' + encodeURIComponent(destination)} key={destination}><span><MapPin size={16} />{destination}</span><ArrowRight size={16} /></Link>)}</div>
      </section>
      <section className="story-closing story-reveal"><p className="eyebrow">Make your next break a Bookstay</p><h2>Your Maharashtra getaway<br /><em>starts here.</em></h2><Link href="/stays" className="modal-primary-btn">Browse featured stays <ArrowRight size={16} /></Link><Link href="/sightseeing" className="text-link">Explore local sightseeing <ArrowRight size={16} /></Link></section>
    </main>
    <footer className="story-footer"><span>© 2026 Bookstay. Maharashtra getaways.</span><Link href="/">Back to home <ArrowRight size={14} /></Link></footer>
  </div>;
}
