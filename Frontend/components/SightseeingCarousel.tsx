'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, Pause, Play } from 'lucide-react';
import { maharashtraGuides } from '@/lib/maharashtra';

export function SightseeingCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const root = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const count = maharashtraGuides.length;
  const go = (index: number) => setActive((index + count) % count);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update(); preference.addEventListener('change', update);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    if (root.current) observer.observe(root.current);
    return () => { observer.disconnect(); preference.removeEventListener('change', update); };
  }, []);
  useEffect(() => {
    if (paused || hovered || focused || !visible || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(value => (value + 1) % count);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [active, paused, hovered, focused, visible, reducedMotion, count]);

  return <section ref={root} className="section-pad sightseeing-section sightseeing-carousel" id="sightseeing" aria-label="Maharashtra sightseeing guide" aria-roledescription="carousel"
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}
    onTouchStart={event => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
    onTouchEnd={event => { const start = touch.current; touch.current = null; if (!start) return; const dx = event.changedTouches[0].clientX - start.x; const dy = event.changedTouches[0].clientY - start.y; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) go(active + (dx < 0 ? 1 : -1)); }}>
    <div className="sightseeing-carousel-window">
      <div className="sightseeing-carousel-track" style={{ transform: `translateX(-${active * 100}%)` }}>
        {maharashtraGuides.map((guide, index) => <div key={guide.name} className="sightseeing-carousel-slide" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${count}: ${guide.name}`} aria-hidden={index !== active}
          ref={element => { if (element) { if (index !== active) element.setAttribute('inert', ''); else element.removeAttribute('inert'); } }}>
          <div className="testimonial-quote">
            <p className="eyebrow">Maharashtra sightseeing</p>
            <h2>{guide.name} <em>awaits.</em></h2>
            <p>{guide.description}</p>
            <ul className="sightseeing-places">{guide.places.map(place => <li key={place}><MapPin size={15} />{place}</li>)}</ul>
            <Link className="outline-link" href={'/search?location=' + encodeURIComponent(guide.name)}>View stays in {guide.name} <ArrowRight size={16} /></Link>
          </div>
          <div className="sightseeing-highlights">
            <p className="eyebrow">Choose your kind of getaway</p><h3>{guide.title}</h3>
            <div className="sightseeing-destination-tabs" role="group" aria-label="Sightseeing destinations">{maharashtraGuides.map((destination, target) => <button type="button" key={destination.name} aria-pressed={active === target} onClick={() => go(target)}>{destination.name}</button>)}</div>
            <p>Choose a stay near the places you want to explore. Discover local places at your own pace, then return to a relaxed stay.</p>
          </div>
        </div>)}
      </div>
    </div>
    <div className="testimonial-controls sightseeing-carousel-controls">
      <span aria-live={paused || focused ? 'polite' : 'off'}>{String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
      <button type="button" onClick={() => go(active - 1)} aria-label="Previous sightseeing destination"><ChevronLeft size={17} /></button>
      <button type="button" onClick={() => go(active + 1)} aria-label="Next sightseeing destination"><ChevronRight size={17} /></button>
      {!reducedMotion && <button type="button" onClick={() => setPaused(value => !value)} aria-label={paused ? 'Play sightseeing slider' : 'Pause sightseeing slider'}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>}
    </div>
  </section>;
}
