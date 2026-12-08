import './globals.css';
import type { Metadata } from 'next';

const title = 'Bookstay | Hotels, Villas & Rooms';
const description = 'Find your next stay with Bookstay. Explore Maharashtra getaways and local sights from the Sahyadri hills to the Konkan coast.';

export const metadata: Metadata = {
  metadataBase: new URL('https://bookstay.in'),
  title,
  description,
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
  openGraph: {
<<<<<<< HEAD
    title: 'Bookstay — Maharashtra Villas & Sightseeing',
    description: 'Discover Maharashtra villa stays in Lonavala, Alibaug, Karjat, Mahabaleshwar and Igatpuri, with local sightseeing inspiration.',
    images: ['/destinations/lonavala.jpg'],
=======
    title,
    description,
    images: [{ url: '/photos/bookstay-share.jpg', width: 1200, height: 630, alt: 'Misty Sahyadri hills seen from a shaded balcony' }],
>>>>>>> 42e3d1aec9689ae1f04c42e66378d41adc584aac
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
