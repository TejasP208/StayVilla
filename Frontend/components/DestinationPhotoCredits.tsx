import { destinationPhotos } from '@/lib/destination-photos';

export function DestinationPhotoCredits({ destinations }: { destinations?: readonly string[] }) {
  return <details className="destination-photo-credits"><summary>Destination photo credits</summary><ul>{Object.entries(destinationPhotos).filter(([name]) => !destinations || destinations.includes(name)).map(([name, photo]) => <li key={name}>{name}: <a href={photo.source} target="_blank" rel="noopener noreferrer">{photo.author}</a> · <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">{photo.license}</a>. Resized and cropped for display.</li>)}</ul></details>;
}
