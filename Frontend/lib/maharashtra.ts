import { destinationPhotos as verifiedPhotos } from './destination-photos';
// Sightseeing references: Government of Maharashtra Department of Tourism.
export const maharashtraGuides = [
  {
    "name": "Lonavala",
    "title": "Forts, caves & Sahyadri views",
    "description": "Pair your villa stay with the hill landscapes of Lonavala. Explore historic forts, rock-cut caves and views of Pawna Lake.",
    "places": [
      "Lohagad Fort",
      "Karla & Bhaja Caves",
      "Pawna Lake"
    ],
    "source": "https://maharashtratourism.gov.in/nature/lonavala/"
  },
  {
    "name": "Alibaug",
    "title": "Konkan beaches & coastal heritage",
    "description": "Build a coastal break around Alibaug Beach and Kolaba Fort, then return to your villa for a relaxed evening.",
    "places": [
      "Alibaug Beach",
      "Kolaba Fort",
      "Konkan coast"
    ],
    "source": "https://maharashtratourism.gov.in/districts/raigad/"
  },
  {
    "name": "Karjat",
    "title": "Ancient caves & countryside escapes",
    "description": "Make Karjat your base for exploring the Kondana Caves and enjoying the green countryside of Raigad.",
    "places": [
      "Kondana Caves",
      "Raigad countryside"
    ],
    "source": "https://maharashtratourism.gov.in/adventure-tourism/"
  },
  {
    "name": "Mahabaleshwar",
    "title": "Lake days & valley viewpoints",
    "description": "Discover Venna Lake, the valley views at Arthur’s Seat and the history of Pratapgad Fort during your hill-station getaway.",
    "places": [
      "Venna Lake",
      "Arthur’s Seat",
      "Pratapgad Fort"
    ],
    "source": "https://maharashtratourism.gov.in/nature/mahabaleshwar/"
  },
  {
    "name": "Kalyan",
    "title": "Historic forts & local discoveries",
    "description": "Discover Durgadi Fort in Kalyan, then plan a day exploring the historic Malanggad area nearby. Make time to enjoy the city between your outings.",
    "places": [
      "Durgadi Fort",
      "Malanggad (near Kalyan)"
    ],
    "source": "https://thane.nic.in/en/important-places/"
  },
  {
    "name": "Panvel",
    "title": "Forest trails & Karnala views",
    "description": "Explore Karnala Bird Sanctuary near Panvel, with forest trails, birdwatching and the hilltop Karnala Fort. Return to Panvel after a day in nature.",
    "places": [
      "Karnala Bird Sanctuary",
      "Karnala Fort"
    ],
    "source": "https://raigad.gov.in/en/tourist-place/forts-in-raigad/"
  }
] as const;

export const destinationPhotos = [
  {
    destination: 'Lonavala',
    image: '/photos/lonavala.webp',
    subject: 'Hills and valleys seen from Tiger Point in Lonavala',
    photographer: 'Sunishu5',
    source: 'https://commons.wikimedia.org/wiki/File:Tiger_Point_Lonavala.jpg',
    license: 'CC0 1.0',
  },
  {
    destination: 'Alibaug',
    image: '/photos/alibaug.webp',
    subject: 'Sunset at Varsoli Beach in Alibaug',
    photographer: 'Vedant Agrawal',
    source: 'https://unsplash.com/photos/8FeUafytiVM',
    license: 'Unsplash License',
  },
  {
    destination: 'Karjat',
    image: '/photos/karjat.webp',
    subject: 'A lake surrounded by hills in Karjat',
    photographer: 'Gaurav Nik',
    source: 'https://www.pexels.com/photo/14042592/',
    license: 'Pexels License',
  },
  {
    destination: 'Mahabaleshwar',
    image: '/photos/mahabaleshwar.webp',
    subject: 'Venna Lake',
    photographer: 'Rituvinay',
    source: 'https://commons.wikimedia.org/wiki/File:Venna_lake._Mahabaleshwar(1).jpg',
    license: 'BY',
  },

  ...['Kalyan', 'Panvel'].map(destination => { const photo = verifiedPhotos[destination]; return { destination, image: photo.src, subject: photo.alt, photographer: photo.author, source: photo.source, license: photo.license }; }),
] as const;
