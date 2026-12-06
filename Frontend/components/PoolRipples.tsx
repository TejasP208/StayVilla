'use client';

import { useEffect, useRef } from 'react';

type Ripple = { x: number; y: number; born: number; strength: number };

export function PoolRipples({ mobile = false, src }: { mobile?: boolean; src: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    let lastAmbient = -2000;
    let lastPointer = 0;
    let previousPoint: { x: number; y: number } | null = null;
    let ripples: Ripple[] = [];
    const image = new Image();
    image.src = src;

    const imageBounds = () => {
      const scale = Math.max(width / (image.naturalWidth || width), height / (image.naturalHeight || height));
      const w = (image.naturalWidth || width) * scale;
      const h = (image.naturalHeight || height) * scale;
      return { x: (width - w) / 2, y: (height - h) / 2, w, h };
    };

    const poolPath = () => {
      const path = new Path2D();
      path.rect(0, 0, width, height);
      return path;
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      if (!visible || document.hidden || !width || !height) {
        frame = 0;
        return;
      }
      ripples = ripples.filter((ripple) => now - ripple.born < 3200);
      if (ripples.length === 0 && now - lastAmbient > 3600) {
        const bounds = imageBounds();
        ripples.push({ x: bounds.x + bounds.w * (0.49 + Math.random() * 0.04), y: bounds.y + bounds.h * (0.61 + Math.random() * 0.06), born: now - 160, strength: 0.5 });

        lastAmbient = now;
      }
      ripples = ripples.filter((ripple) => now - ripple.born < 3200);
      ctx.save();
      ctx.clip(poolPath());
      for (const ripple of ripples) {
        const age = (now - ripple.born) / 3200;
        for (let ring = 0; ring < 3; ring++) {
          const phase = age - ring * 0.075;
          if (phase <= 0) continue;
          const depth = Math.max(0.2, Math.min(1, ripple.y / height));
          const flatten = 0.65 + depth * 0.2;
          const radius = 3 + Math.pow(phase, 0.8) * Math.min(width * 0.2, 220);
          const fade = Math.min(1, phase * 35) * Math.pow(1 - age, 1.6) * ripple.strength / (1 + ring * 0.25);
          // Refract the actual photograph in thin wave bands, rather than only
          // painting rings. Preserve the hero's original dark overlays.
          if (image.complete && image.naturalWidth && fade > 0.04) {
            const bounds = imageBounds();
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(ripple.x, ripple.y, radius + 3, (radius + 3) * flatten, 0, 0, Math.PI * 2);
            ctx.ellipse(ripple.x, ripple.y, Math.max(0.1, radius - 3), Math.max(0.1, radius - 3) * flatten, 0, 0, Math.PI * 2);
            ctx.clip('evenodd');
            ctx.globalAlpha = fade * 0.38;
            const displacement = Math.sin(phase * 22 - ring) * 3 * ripple.strength;
            ctx.drawImage(image, bounds.x + displacement, bounds.y + displacement * flatten, bounds.w, bounds.h);
            ctx.restore();
          }
          ctx.beginPath();
          ctx.ellipse(ripple.x, ripple.y, radius, radius * flatten, 0, 0, Math.PI * 2);
          ctx.lineWidth = 2;
          const reflection = ctx.createLinearGradient(ripple.x - radius, ripple.y - radius * flatten, ripple.x + radius, ripple.y + radius * flatten);
          reflection.addColorStop(0, `rgba(219, 255, 244, ${fade * 0.8})`);
          reflection.addColorStop(0.45, `rgba(157, 235, 222, ${fade * 0.12})`);
          reflection.addColorStop(1, `rgba(235, 249, 220, ${fade * 0.65})`);
          ctx.strokeStyle = reflection;
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(ripple.x, ripple.y + 2, radius, radius * flatten, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(2, 30, 34, ${fade * 0.55})`;
          ctx.stroke();
        }
      }
      ctx.restore();
      frame = requestAnimationFrame(draw);
    };
    const start = () => {
      if (!frame && visible && !document.hidden && width && height) {
        frame = requestAnimationFrame(draw);
      }
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      ripples = [];
      previousPoint = null;
      lastAmbient = performance.now() - 2200;
      ctx.clearRect(0, 0, width, height);
      start();
    };
    const resize = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const density = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      ctx.setTransform(density, 0, 0, density, 0, 0);
      reset();
    });
    resize.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      reset();
    });
    intersection.observe(canvas);
    const onPointer = (event: PointerEvent) => {
      if (!visible || !width) return;
      if (event.target instanceof Element && event.target.closest('button, a, input, .search-card')) return;
      const now = performance.now();
      // Finish the current disturbance before accepting another hover wave.
      if (ripples.some((ripple) => now - ripple.born < 3200)) return;
      if (now - lastPointer < 65 && event.type !== 'pointerdown') return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      // Test in CSS pixels independently of the canvas pixel density.
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const inPool = ctx.isPointInPath(poolPath(), x, y);
      ctx.restore();
      if (!inPool) return;
      const distance = previousPoint ? Math.hypot(x - previousPoint.x, y - previousPoint.y) : 24;
      if (distance < 10 && event.type !== 'pointerdown') return;
      lastPointer = now;
      previousPoint = { x, y };
      ripples.push({ x, y, born: now, strength: event.type === 'pointerdown' ? 0.95 : 0.8 });
      lastAmbient = now;
      start();
    };
    host.addEventListener('pointermove', onPointer, { passive: true });
    host.addEventListener('pointerdown', onPointer, { passive: true });
    document.addEventListener('visibilitychange', reset);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      host.removeEventListener('pointermove', onPointer);
      host.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('visibilitychange', reset);
    };
  }, [src]);

  return <canvas ref={ref} className={`pool-ripples ${mobile ? 'pool-ripples-mobile' : 'pool-ripples-desktop'}`} aria-hidden="true" />;
}
