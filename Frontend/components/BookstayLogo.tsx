import React from 'react';

interface BookstayLogoProps {
  variant?: 'dark' | 'light';
  height?: number;
  className?: string;
}

/**
 * Renders the Bookstay crest and wordmark logo.
 * Use `variant="light"` on dark surfaces (hero, footer, dark headers)
 * and `variant="dark"` on light/cream surfaces.
 */
export function BookstayLogo({
  variant = 'dark',
  height = 54,
  className = '',
}: BookstayLogoProps) {
  const src = variant === 'light' ? '/bookstay-logo-light.png' : '/bookstay-logo.png';
  const width = Math.round(height * (1111 / 757));

  return (
    <img
      src={src}
      alt="Bookstay — Hotels · Villas · Rooms"
      width={width}
      height={height}
      className={`bookstay-logo-img ${className}`.trim()}
      style={{
        height: `${height}px`,
        width: 'auto',
        display: 'block',
        objectFit: 'contain',
      }}
    />
  );
}
