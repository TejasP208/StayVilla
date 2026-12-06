import type { Metadata } from 'next';
import { VillaResultsPage } from '@/components/VillaResultsPage';

export const metadata: Metadata = { title: 'Featured Maharashtra Villas | Bookstay' };

export default function FeaturedVillasPage() {
  return <VillaResultsPage featured />;
}
