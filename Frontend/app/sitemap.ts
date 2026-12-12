import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site-url';
import { allVillas, isMaharashtraVilla } from '@/lib/villas';

export default function sitemap(): MetadataRoute.Sitemap {
  const sharedInventory = process.env.BOOKSTAY_SHARED_INVENTORY === '1';
  const stayPaths = sharedInventory
    ? ['/shared-stays']
    : ['/stays', ...allVillas.filter(isMaharashtraVilla).map(({ id }) => `/property/${encodeURIComponent(id)}`)];

  return ['/', '/about', '/sightseeing', ...stayPaths].map((path) => ({
    url: new URL(path, siteUrl).href,
  }));
}
