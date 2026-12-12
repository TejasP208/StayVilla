import './globals.css';
import type { Metadata } from 'next';
import { siteUrl } from '@/lib/site-url';

const title = 'Bookstay | Hotels, Villas & Rooms';
const description = 'Find your next stay with Bookstay. Explore Maharashtra getaways and local sights from the Sahyadri hills to the Konkan coast.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
  openGraph: {
    title,
    description,
    images: [{ url: '/photos/bookstay-share.jpg', width: 1200, height: 630, alt: 'Misty Sahyadri hills seen from a shaded balcony' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
