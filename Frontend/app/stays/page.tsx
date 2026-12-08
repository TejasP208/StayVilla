import type { Metadata } from 'next';
import { VillaResultsPage } from '@/components/VillaResultsPage';

export const metadata: Metadata = { title: 'Featured Stays | Bookstay' };

export default function FeaturedStaysPage() {
  return <VillaResultsPage featured />;
}
