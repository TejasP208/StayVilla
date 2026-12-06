'use client';

import { useEffect, useRef } from 'react';

const revealTargets = [
  '.hero-content > *', '.story-reveal',
  '.intro-copy', '.intro-text', '.section-heading', '.mobile-hero-media',
  '.villa-card', '.destination-card', '.trust-grid > *',
  '.trust-intro', '.testimonial-quote', '.testimonial-image', '.sightseeing-highlights',
  '.newsletter-section > div', '.newsletter-form', '.footer-brand', '.footer-links > div', '.footer-bottom',
].join(', ');

export function ScrollEffects() {
  const progress = useRef<HTMLDivElement>(null);
  useEffect(() => { document.documentElement.dataset.motion = 'on'; }, []);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      const range = document.documentElement.scrollHeight - window.innerHeight;
      progress.current?.style.setProperty('--scroll-progress', String(range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0));
      frame = 0;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      resize.disconnect();
    };
  }, []);
  useEffect(() => {
    const root = document.querySelector('.site-shell');
    if (!root || !('IntersectionObserver' in window) || !('animate' in Element.prototype)) return;


    const compact = window.matchMedia('(max-width: 768px)');
    const seen = new WeakSet<Element>();
    const animations = new Map<Element, Animation>();
    const entered = new WeakSet<Element>();

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          // Re-arm only after the section has completely left the screen.
          if (entry.boundingClientRect.bottom < 0 || entry.boundingClientRect.top > window.innerHeight) entered.delete(entry.target);
          continue;
        }
        if (entered.has(entry.target)) continue;
        entered.add(entry.target);
        if (entry.target.contains(document.activeElement)) continue;

        // Animate on arrival only: content remains visible if JS or observers fail.
        const siblings = Array.from(entry.target.parentElement?.children ?? [])
          .filter((element) => element.matches(revealTargets));
        const delay = Math.max(0, siblings.indexOf(entry.target)) % 3 * (compact.matches ? 100 : 160);
        animations.get(entry.target)?.cancel();
        const animation = entry.target.animate([
          { opacity: 0, transform: `translateY(${compact.matches ? 22 : 40}px)` },
          { opacity: 1, transform: 'translateY(0)' },
        ], {
          duration: compact.matches ? 1000 : 1400,
          delay,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards',
        });
        animations.set(entry.target, animation);
        animation.onfinish = () => animations.delete(entry.target);
      }
    }, { threshold: [0, 0.12], rootMargin: '0px 0px -40px 0px' });

    const discover = () => {
      root.querySelectorAll(revealTargets).forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        observer.observe(element);
      });
    };
    discover();

    // Include cards added by searches and admin updates without scroll handlers.
    const mutations = new MutationObserver(discover);
    mutations.observe(root, { childList: true, subtree: true });
    const stopAnimations = () => {
      animations.forEach((animation) => animation.cancel());
      animations.clear();
    };
    const onFocus = (event: Event) => {
      animations.forEach((animation, element) => {
        if (event.target instanceof Node && element.contains(event.target)) {
          animation.cancel();
          animations.delete(element);
        }
      });
    };
    root.addEventListener('focusin', onFocus);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      root.removeEventListener('focusin', onFocus);
      stopAnimations();
    };
  }, []);

  return <div ref={progress} className="scroll-progress" aria-hidden="true" />;
}
