import { destinationPhotos } from '@/lib/destination-photos';
import { DestinationPhotoCredits } from '@/components/DestinationPhotoCredits';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, MapPin, Compass, ExternalLink } from 'lucide-react';
import { BookstayLogo } from '@/components/BookstayLogo';
import { ScrollEffects } from '@/components/ScrollEffects';
import { maharashtraGuides } from '@/lib/maharashtra';

export const metadata: Metadata = {
  title: 'Maharashtra Sightseeing | Bookstay',
  description: 'Explore forts, caves, beaches and viewpoints around Lonavala, Alibaug, Karjat, Mahabaleshwar and Igatpuri. Find a place to stay nearby.',
};

export default function SightseeingPage() {
  return <div className="site-shell sightseeing-route">
    <ScrollEffects />
    <header className="prop-navbar"><div className="prop-navbar-inner">
      <div className="prop-nav-left"><Link href="/" className="prop-back-link"><ArrowLeft size={14} />Home</Link></div>
      <Link href="/" className="prop-brand" aria-label="Bookstay home"><BookstayLogo variant="dark" height={64} /></Link>
      <div className="prop-nav-right"><Link href="/stays" className="prop-action-btn">Featured Stays</Link></div>
    </div></header>
    <main className="sightseeing-route-main">
      <section className="sightseeing-route-intro story-reveal">
        <p className="eyebrow">Beyond your villa</p>
        <h1>Discover <em>Maharashtra.</em></h1>
        <p>Hill-station mornings, historic forts and days by the coast. Explore the places around our villa destinations and make your getaway your own.</p>
        <Link className="text-link" href="/stays">Find a stay <ArrowRight size={16} /></Link>
      </section>
      <div className="sightseeing-route-layout">
        <nav className="sightseeing-route-nav" aria-label="Sightseeing destinations"><p className="eyebrow">Explore by destination</p>
          {maharashtraGuides.map((guide) => <a key={guide.name} href={'#' + guide.name.toLowerCase()}><MapPin size={15} />{guide.name}<ArrowRight size={14} /></a>)}
        </nav>
        <div className="sightseeing-route-guides">{maharashtraGuides.map((guide, index) => <article className="sightseeing-guide-card story-reveal" id={guide.name.toLowerCase()} key={guide.name}>
          <figure className="sightseeing-destination-photo"><img src={destinationPhotos[guide.name].src} alt={destinationPhotos[guide.name].alt} loading="lazy" decoding="async" /><figcaption>{destinationPhotos[guide.name].alt}</figcaption></figure>
          <div className="sightseeing-guide-topline"><p className="eyebrow">{guide.title}</p><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span></div>
          <h2>{guide.name}</h2><p className="sightseeing-guide-description">{guide.description}</p>
          <h3><Compass size={16} />Places to explore</h3>
          <ul className="sightseeing-places">{guide.places.map((place) => <li key={place}><MapPin size={15} />{place}</li>)}</ul>
          <div className="sightseeing-guide-actions"><Link className="outline-link" href={'/search?location=' + encodeURIComponent(guide.name)}>View villas in {guide.name} <ArrowRight size={16} /></Link>
          <a className="sightseeing-guide-source" href={guide.source} target="_blank" rel="noopener noreferrer">Official tourism guide <ExternalLink size={13} /></a></div>
        </article>)}</div>
      </div>
<<<<<<< HEAD
      <DestinationPhotoCredits />
      <section className="sightseeing-route-closing story-reveal"><h2>Find your place to <em>unwind.</em></h2><p>Bring your sightseeing plans together with a Maharashtra villa stay.</p><Link href="/villas" className="outline-link">Browse featured villas <ArrowRight size={16} /></Link></section>
=======
      <section className="sightseeing-route-closing story-reveal"><h2>Find your place to <em>unwind.</em></h2><p>Find a place to stay near the sights you want to visit.</p><Link href="/stays" className="outline-link">Browse featured stays <ArrowRight size={16} /></Link></section>
>>>>>>> 42e3d1aec9689ae1f04c42e66378d41adc584aac
    </main>
    <footer className="story-footer"><span>© 2026 Bookstay. Maharashtra getaways.</span><Link href="/about">Discover our story <ArrowRight size={14} /></Link></footer>
  </div>;
}
