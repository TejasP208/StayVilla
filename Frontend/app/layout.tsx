import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://bookstay.example'),
  title: 'Bookstay — Maharashtra Villas & Sightseeing',
  description: 'Discover Maharashtra villa stays in Lonavala, Alibaug, Karjat, Mahabaleshwar and Igatpuri, with local sightseeing inspiration.',
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
  openGraph: {
    title: 'Bookstay — Maharashtra Villas & Sightseeing',
    description: 'Discover Maharashtra villa stays in Lonavala, Alibaug, Karjat, Mahabaleshwar and Igatpuri, with local sightseeing inspiration.',
    images: ['https://images.pexels.com/photos/31817160/pexels-photo-31817160.jpeg?auto=compress&cs=tinysrgb&w=1600'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
