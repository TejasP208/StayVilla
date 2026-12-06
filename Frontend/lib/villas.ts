export interface Villa {
  id: string;
  name: string;
  location: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  pricePerNight: number;
  currency: string;
  rating: string;
  reviewsCount: number;
  image: string;
  galleryImages: string[];
  tag: string;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  details: string;
  description: string;
  longDescription?: string;
  amenities: {
    icon: string;
    label: string;
    description: string;
  }[];
  rooms: {
    name: string;
    bedType: string;
    enSuite: boolean;
    features: string;
  }[];
  highlights: string[];
  houseRules: string[];
  host: {
    name: string;
    role: string;
    avatar: string;
    badge: string;
    responseRate: string;
  };
  reviews: {
    id: string;
    author: string;
    avatar: string;
    date: string;
    rating: number;
    comment: string;
    stayType: string;
  }[];
}

export const popularDestinations = ["Lonavala","Alibaug","Karjat","Mahabaleshwar","Igatpuri"] as const;

export function isMaharashtraVilla(villa: Villa): boolean {
  return /\bmaharashtra\b/i.test(villa.location);
}

// Keep existing IDs stable for property links and saved reservations.
export const allVillas: Villa[] = [
  {
    "id": "the-royal-pichola",
    "name": "Sahyadri Pool Villa",
    "location": "Lonavala, Maharashtra",
    "region": "Lonavala",
    "country": "India",
    "latitude": 18.7546,
    "longitude": 73.4062,
    "pricePerNight": 65000,
    "currency": "₹",
    "rating": "4.98",
    "reviewsCount": 52,
    "image": "https://images.pexels.com/photos/3581364/pexels-photo-3581364.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "galleryImages": [
      "https://images.pexels.com/photos/3581364/pexels-photo-3581364.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200"
    ],
    "tag": "Sahyadri Escape",
    "bedrooms": 4,
    "bathrooms": 4,
    "maxGuests": 8,
    "details": "4 bedrooms · 8 guests · Private Pool",
    "description": "A private pool retreat with open terraces and views of the Sahyadri hills.",
    "longDescription": "A private pool retreat with open terraces and views of the Sahyadri hills. Located in Lonavala, Maharashtra, Sahyadri Pool Villa offers 4 bedrooms for up to 8 guests. Gather in the shared living spaces, enjoy a leisurely breakfast and spend time together by the pool or in the garden.",
    "highlights": [
      "Lonavala, Maharashtra",
      "Private swimming pool",
      "Spacious indoor and outdoor living areas",
      "Dedicated concierge assistance",
      "Ideal for family and group getaways"
    ],
    "amenities": [
      {
        "icon": "Waves",
        "label": "Private Pool",
        "description": "A private swimming pool for your group"
      },
      {
        "icon": "Wifi",
        "label": "Wi-Fi",
        "description": "Internet access throughout the villa"
      },
      {
        "icon": "Car",
        "label": "Parking",
        "description": "On-site parking for guests"
      },
      {
        "icon": "Utensils",
        "label": "Dining Area",
        "description": "Shared dining space for family meals"
      },
      {
        "icon": "Coffee",
        "label": "Outdoor Seating",
        "description": "Relax in the garden or on the terrace"
      },
      {
        "icon": "ShieldCheck",
        "label": "Concierge Assistance",
        "description": "Support with your stay and local arrangements"
      }
    ],
    "rooms": [
      {
        "name": "Master Suite",
        "bedType": "1 King Bed",
        "enSuite": true,
        "features": "Spacious bedroom with a private bathroom"
      },
      {
        "name": "Guest Bedroom 2",
        "bedType": "1 King Bed",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      },
      {
        "name": "Guest Bedroom 3",
        "bedType": "1 Queen Bed",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      },
      {
        "name": "Guest Bedroom 4",
        "bedType": "2 Twin Beds (convertible)",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      }
    ],
    "houseRules": [
      "Check-in: 2:00 PM onwards · Check-out: 11:00 AM",
      "Quiet hours after 10:00 PM",
      "Smoking permitted only in designated outdoor areas",
      "Contact the concierge before bringing pets"
    ],
    "host": {
      "name": "Bookstay Maharashtra Stays",
      "role": "Superhost & Estate Manager",
      "avatar": "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200",
      "badge": "Bookstay Verified Luxury Host",
      "responseRate": "100% (within 15 minutes)"
    },
    "reviews": []
  },
  {
    "id": "villa-sol-de-goa",
    "name": "Alibaug Palm Retreat",
    "location": "Alibaug, Maharashtra",
    "region": "Alibaug",
    "country": "India",
    "latitude": 18.6414,
    "longitude": 72.8722,
    "pricePerNight": 42000,
    "currency": "₹",
    "rating": "4.96",
    "reviewsCount": 48,
    "image": "https://images.pexels.com/photos/4429334/pexels-photo-4429334.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "galleryImages": [
      "https://images.pexels.com/photos/4429334/pexels-photo-4429334.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1571468/pexels-photo-1571468.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/261101/pexels-photo-261101.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/271618/pexels-photo-271618.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/276724/pexels-photo-276724.jpeg?auto=compress&cs=tinysrgb&w=1200"
    ],
    "tag": "Coastal Retreat",
    "bedrooms": 3,
    "bathrooms": 3,
    "maxGuests": 6,
    "details": "3 bedrooms · 6 guests · Private Pool",
    "description": "A coastal villa with a private pool, shaded verandas and a garden for relaxed family breaks.",
    "longDescription": "A coastal villa with a private pool, shaded verandas and a garden for relaxed family breaks. Located in Alibaug, Maharashtra, Alibaug Palm Retreat offers 3 bedrooms for up to 6 guests. Gather in the shared living spaces, enjoy a leisurely breakfast and spend time together by the pool or in the garden.",
    "highlights": [
      "Alibaug, Maharashtra",
      "Private swimming pool",
      "Spacious indoor and outdoor living areas",
      "Dedicated concierge assistance",
      "Ideal for family and group getaways"
    ],
    "amenities": [
      {
        "icon": "Waves",
        "label": "Private Pool",
        "description": "A private swimming pool for your group"
      },
      {
        "icon": "Wifi",
        "label": "Wi-Fi",
        "description": "Internet access throughout the villa"
      },
      {
        "icon": "Car",
        "label": "Parking",
        "description": "On-site parking for guests"
      },
      {
        "icon": "Utensils",
        "label": "Dining Area",
        "description": "Shared dining space for family meals"
      },
      {
        "icon": "Coffee",
        "label": "Outdoor Seating",
        "description": "Relax in the garden or on the terrace"
      },
      {
        "icon": "ShieldCheck",
        "label": "Concierge Assistance",
        "description": "Support with your stay and local arrangements"
      }
    ],
    "rooms": [
      {
        "name": "Master Suite",
        "bedType": "1 King Bed",
        "enSuite": true,
        "features": "Spacious bedroom with a private bathroom"
      },
      {
        "name": "Guest Bedroom 2",
        "bedType": "1 Queen Bed",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      },
      {
        "name": "Guest Bedroom 3",
        "bedType": "1 Queen Bed",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      }
    ],
    "houseRules": [
      "Check-in: 2:00 PM onwards · Check-out: 11:00 AM",
      "Quiet hours after 10:00 PM",
      "Smoking permitted only in designated outdoor areas",
      "Contact the concierge before bringing pets"
    ],
    "host": {
      "name": "Bookstay Maharashtra Stays",
      "role": "Maharashtra Villa Host",
      "avatar": "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200",
      "badge": "Bookstay Certified Host",
      "responseRate": "100% (within 30 minutes)"
    },
    "reviews": []
  },
  {
    "id": "kumarakom-waters-edge",
    "name": "Karjat Riverside Estate",
    "location": "Karjat, Maharashtra",
    "region": "Karjat",
    "country": "India",
    "latitude": 18.9102,
    "longitude": 73.3283,
    "pricePerNight": 38000,
    "currency": "₹",
    "rating": "5.0",
    "reviewsCount": 39,
    "image": "https://images.pexels.com/photos/962464/pexels-photo-962464.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "galleryImages": [
      "https://images.pexels.com/photos/962464/pexels-photo-962464.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1571470/pexels-photo-1571470.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/261108/pexels-photo-261108.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/271619/pexels-photo-271619.jpeg?auto=compress&cs=tinysrgb&w=1200"
    ],
    "tag": "Sahyadri Escape",
    "bedrooms": 3,
    "bathrooms": 3,
    "maxGuests": 6,
    "details": "3 bedrooms · 6 guests · Waterfront",
    "description": "A countryside estate with spacious living areas, landscaped grounds and a private pool.",
    "longDescription": "A countryside estate with spacious living areas, landscaped grounds and a private pool. Located in Karjat, Maharashtra, Karjat Riverside Estate offers 3 bedrooms for up to 6 guests. Gather in the shared living spaces, enjoy a leisurely breakfast and spend time together by the pool or in the garden.",
    "highlights": [
      "Karjat, Maharashtra",
      "Private swimming pool",
      "Spacious indoor and outdoor living areas",
      "Dedicated concierge assistance",
      "Ideal for family and group getaways"
    ],
    "amenities": [
      {
        "icon": "Waves",
        "label": "Private Pool",
        "description": "A private swimming pool for your group"
      },
      {
        "icon": "Wifi",
        "label": "Wi-Fi",
        "description": "Internet access throughout the villa"
      },
      {
        "icon": "Car",
        "label": "Parking",
        "description": "On-site parking for guests"
      },
      {
        "icon": "Utensils",
        "label": "Dining Area",
        "description": "Shared dining space for family meals"
      },
      {
        "icon": "Coffee",
        "label": "Outdoor Seating",
        "description": "Relax in the garden or on the terrace"
      },
      {
        "icon": "ShieldCheck",
        "label": "Concierge Assistance",
        "description": "Support with your stay and local arrangements"
      }
    ],
    "rooms": [
      {
        "name": "Master Suite",
        "bedType": "1 King Bed",
        "enSuite": true,
        "features": "Spacious bedroom with a private bathroom"
      },
      {
        "name": "Guest Bedroom 2",
        "bedType": "1 Queen Bed",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      },
      {
        "name": "Guest Bedroom 3",
        "bedType": "2 Twin Beds (convertible)",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      }
    ],
    "houseRules": [
      "Check-in: 2:00 PM onwards · Check-out: 11:00 AM",
      "Quiet hours after 10:00 PM",
      "Smoking permitted only in designated outdoor areas",
      "Contact the concierge before bringing pets"
    ],
    "host": {
      "name": "Bookstay Maharashtra Stays",
      "role": "Karjat Villa Host",
      "avatar": "https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=200",
      "badge": "Bookstay Premium Partner",
      "responseRate": "100% (within 10 minutes)"
    },
    "reviews": []
  },
  {
    "id": "the-himalayan-pine-chalet",
    "name": "Mahabaleshwar Valley Villa",
    "location": "Mahabaleshwar, Maharashtra",
    "region": "Mahabaleshwar",
    "country": "India",
    "latitude": 17.9307,
    "longitude": 73.6477,
    "pricePerNight": 32000,
    "currency": "₹",
    "rating": "4.95",
    "reviewsCount": 41,
    "image": "https://images.pexels.com/photos/2670898/pexels-photo-2670898.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "galleryImages": [
      "https://images.pexels.com/photos/2670898/pexels-photo-2670898.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1571459/pexels-photo-1571459.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/259962/pexels-photo-259962.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/271643/pexels-photo-271643.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/276724/pexels-photo-276724.jpeg?auto=compress&cs=tinysrgb&w=1200"
    ],
    "tag": "Sahyadri Escape",
    "bedrooms": 4,
    "bathrooms": 4,
    "maxGuests": 8,
    "details": "4 bedrooms · 8 guests · Mountain Views",
    "description": "A hill retreat with valley views, comfortable bedrooms and outdoor spaces for quiet evenings.",
    "longDescription": "A hill retreat with valley views, comfortable bedrooms and outdoor spaces for quiet evenings. Located in Mahabaleshwar, Maharashtra, Mahabaleshwar Valley Villa offers 4 bedrooms for up to 8 guests. Gather in the shared living spaces, enjoy a leisurely breakfast and spend time together by the pool or in the garden.",
    "highlights": [
      "Mahabaleshwar, Maharashtra",
      "Private swimming pool",
      "Spacious indoor and outdoor living areas",
      "Dedicated concierge assistance",
      "Ideal for family and group getaways"
    ],
    "amenities": [
      {
        "icon": "Waves",
        "label": "Private Pool",
        "description": "A private swimming pool for your group"
      },
      {
        "icon": "Wifi",
        "label": "Wi-Fi",
        "description": "Internet access throughout the villa"
      },
      {
        "icon": "Car",
        "label": "Parking",
        "description": "On-site parking for guests"
      },
      {
        "icon": "Utensils",
        "label": "Dining Area",
        "description": "Shared dining space for family meals"
      },
      {
        "icon": "Coffee",
        "label": "Outdoor Seating",
        "description": "Relax in the garden or on the terrace"
      },
      {
        "icon": "ShieldCheck",
        "label": "Concierge Assistance",
        "description": "Support with your stay and local arrangements"
      }
    ],
    "rooms": [
      {
        "name": "Master Suite",
        "bedType": "1 King Bed",
        "enSuite": true,
        "features": "Spacious bedroom with a private bathroom"
      },
      {
        "name": "Guest Bedroom 2",
        "bedType": "1 King Bed",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      },
      {
        "name": "Guest Bedroom 3",
        "bedType": "1 Queen Bed",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      },
      {
        "name": "Guest Bedroom 4",
        "bedType": "2 Twin Beds",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      }
    ],
    "houseRules": [
      "Check-in: 2:00 PM onwards · Check-out: 11:00 AM",
      "Quiet hours after 10:00 PM",
      "Smoking permitted only in designated outdoor areas",
      "Contact the concierge before bringing pets"
    ],
    "host": {
      "name": "Bookstay Maharashtra Stays",
      "role": "Mahabaleshwar Villa Host",
      "avatar": "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200",
      "badge": "Bookstay Mountain Specialist",
      "responseRate": "100% (within 20 minutes)"
    },
    "reviews": []
  },
  {
    "id": "haveli-amer-heritage",
    "name": "Igatpuri Mistwood Villa",
    "location": "Igatpuri, Maharashtra",
    "region": "Igatpuri",
    "country": "India",
    "latitude": 19.6967,
    "longitude": 73.5632,
    "pricePerNight": 75000,
    "currency": "₹",
    "rating": "4.99",
    "reviewsCount": 64,
    "image": "https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "galleryImages": [
      "https://images.pexels.com/photos/1007426/pexels-photo-1007426.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1571463/pexels-photo-1571463.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1643384/pexels-photo-1643384.jpeg?auto=compress&cs=tinysrgb&w=1200"
    ],
    "tag": "Sahyadri Escape",
    "bedrooms": 5,
    "bathrooms": 5,
    "maxGuests": 10,
    "details": "5 bedrooms · 10 guests · Private Courtyard & Pool",
    "description": "A peaceful hill villa with a private pool and terraces overlooking the green countryside.",
    "longDescription": "A peaceful hill villa with a private pool and terraces overlooking the green countryside. Located in Igatpuri, Maharashtra, Igatpuri Mistwood Villa offers 5 bedrooms for up to 10 guests. Gather in the shared living spaces, enjoy a leisurely breakfast and spend time together by the pool or in the garden.",
    "highlights": [
      "Igatpuri, Maharashtra",
      "Private swimming pool",
      "Spacious indoor and outdoor living areas",
      "Dedicated concierge assistance",
      "Ideal for family and group getaways"
    ],
    "amenities": [
      {
        "icon": "Waves",
        "label": "Private Pool",
        "description": "A private swimming pool for your group"
      },
      {
        "icon": "Wifi",
        "label": "Wi-Fi",
        "description": "Internet access throughout the villa"
      },
      {
        "icon": "Car",
        "label": "Parking",
        "description": "On-site parking for guests"
      },
      {
        "icon": "Utensils",
        "label": "Dining Area",
        "description": "Shared dining space for family meals"
      },
      {
        "icon": "Coffee",
        "label": "Outdoor Seating",
        "description": "Relax in the garden or on the terrace"
      },
      {
        "icon": "ShieldCheck",
        "label": "Concierge Assistance",
        "description": "Support with your stay and local arrangements"
      }
    ],
    "rooms": [
      {
        "name": "Master Suite",
        "bedType": "1 King Bed",
        "enSuite": true,
        "features": "Spacious bedroom with a private bathroom"
      },
      {
        "name": "Guest Bedroom 2",
        "bedType": "1 King Bed",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      },
      {
        "name": "Guest Bedroom 3",
        "bedType": "1 King Bed",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      },
      {
        "name": "Guest Bedroom 4",
        "bedType": "1 Queen Bed",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      },
      {
        "name": "Guest Bedroom 5",
        "bedType": "2 Twin Beds (convertible)",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      }
    ],
    "houseRules": [
      "Check-in: 2:00 PM onwards · Check-out: 11:00 AM",
      "Quiet hours after 10:00 PM",
      "Smoking permitted only in designated outdoor areas",
      "Contact the concierge before bringing pets"
    ],
    "host": {
      "name": "Bookstay Maharashtra Stays",
      "role": "Heritage Custodian & Superhost",
      "avatar": "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=200",
      "badge": "Bookstay Ultra Luxury Heritage",
      "responseRate": "100% (within 5 minutes)"
    },
    "reviews": []
  },
  {
    "id": "coorg-mistwood-estate",
    "name": "Lonavala Garden Estate",
    "location": "Lonavala, Maharashtra",
    "region": "Lonavala",
    "country": "India",
    "latitude": 18.7546,
    "longitude": 73.4062,
    "pricePerNight": 28000,
    "currency": "₹",
    "rating": "4.97",
    "reviewsCount": 36,
    "image": "https://images.pexels.com/photos/4482064/pexels-photo-4482064.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "galleryImages": [
      "https://images.pexels.com/photos/4482064/pexels-photo-4482064.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/261101/pexels-photo-261101.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/271618/pexels-photo-271618.jpeg?auto=compress&cs=tinysrgb&w=1200"
    ],
    "tag": "Sahyadri Escape",
    "bedrooms": 4,
    "bathrooms": 4,
    "maxGuests": 8,
    "details": "4 bedrooms · 8 guests · 50-Acre Estate",
    "description": "A spacious garden estate with a private pool and room for family gatherings in the hills.",
    "longDescription": "A spacious garden estate with a private pool and room for family gatherings in the hills. Located in Lonavala, Maharashtra, Lonavala Garden Estate offers 4 bedrooms for up to 8 guests. Gather in the shared living spaces, enjoy a leisurely breakfast and spend time together by the pool or in the garden.",
    "highlights": [
      "Lonavala, Maharashtra",
      "Private swimming pool",
      "Spacious indoor and outdoor living areas",
      "Dedicated concierge assistance",
      "Ideal for family and group getaways"
    ],
    "amenities": [
      {
        "icon": "Waves",
        "label": "Private Pool",
        "description": "A private swimming pool for your group"
      },
      {
        "icon": "Wifi",
        "label": "Wi-Fi",
        "description": "Internet access throughout the villa"
      },
      {
        "icon": "Car",
        "label": "Parking",
        "description": "On-site parking for guests"
      },
      {
        "icon": "Utensils",
        "label": "Dining Area",
        "description": "Shared dining space for family meals"
      },
      {
        "icon": "Coffee",
        "label": "Outdoor Seating",
        "description": "Relax in the garden or on the terrace"
      },
      {
        "icon": "ShieldCheck",
        "label": "Concierge Assistance",
        "description": "Support with your stay and local arrangements"
      }
    ],
    "rooms": [
      {
        "name": "Master Suite",
        "bedType": "1 King Bed",
        "enSuite": true,
        "features": "Spacious bedroom with a private bathroom"
      },
      {
        "name": "Guest Bedroom 2",
        "bedType": "1 King Bed",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      },
      {
        "name": "Guest Bedroom 3",
        "bedType": "1 Queen Bed",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      },
      {
        "name": "Guest Bedroom 4",
        "bedType": "2 Twin Beds (convertible)",
        "enSuite": true,
        "features": "Comfortable bedroom with garden or hillside surroundings"
      }
    ],
    "houseRules": [
      "Check-in: 2:00 PM onwards · Check-out: 11:00 AM",
      "Quiet hours after 10:00 PM",
      "Smoking permitted only in designated outdoor areas",
      "Contact the concierge before bringing pets"
    ],
    "host": {
      "name": "Bookstay Maharashtra Stays",
      "role": "3rd-Generation Planters & Hosts",
      "avatar": "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=200",
      "badge": "Bookstay Superhost",
      "responseRate": "100% (within 15 minutes)"
    },
    "reviews": []
  }
];

export function getVillaById(id: string): Villa | undefined {
  if (typeof window !== 'undefined') {
    try {
      const custom = localStorage.getItem('bookstay-custom-villas');
      if (custom) {
        const parsed: Villa[] = JSON.parse(custom);
        const match = parsed.find((v) => v.id === id);
        if (match) {
          const current = allVillas.find((villa) => villa.id === id);
          return current && !isMaharashtraVilla(match) ? current : match;
        }
      }
    } catch {
      // fallback
    }
  }
  return allVillas.find((v) => v.id === id);
}

export function formatINR(val: number): string {
  return val.toLocaleString('en-IN');
}
