import Link from 'next/link';
import { destinationPhotos } from '@/lib/destination-photos';

export const metadata = { title: 'Photo credits | Bookstay' };

export default function PhotoCreditsPage() {
  return <main className="section-pad" style={{ maxWidth: 960, margin: '0 auto', minHeight: '100vh' }}>
    <Link href="/" className="text-link">Back to home</Link>
    <h1 style={{ margin: '32px 0 16px' }}>Photo credits</h1>
    <p>Destination photography used throughout Bookstay. Images have been resized and cropped for display.</p>
    <ul style={{ paddingLeft: 20, marginTop: 24 }}>{Object.entries(destinationPhotos).map(([name, photo]) => <li key={name} style={{ marginBottom: 20 }}><strong>{name}</strong>: {photo.alt} by <a href={photo.source} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>{photo.author}</a> · <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>{photo.license}</a></li>)}</ul>
  </main>;
}
