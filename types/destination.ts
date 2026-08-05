export interface ThingToDo {
  title: string;
  description: string;
  category: string;
  image?: string;
}

export interface NearbyAttraction {
  name: string;
  distance: string;
  description: string;
  image?: string;
}

export interface DestinationFaq {
  question: string;
  answer: string;
}

export interface Destination {
  id: string;
  slug: string;
  title: string;
  location: string;
  state: string;
  region: string;
  duration: string;
  price: number;
  rating: number;
  reviewCount: number;
  image: string;
  heroImage?: string;
  description: string;
  longDescription?: string;
  highlights?: string[];
  bestSeason?: string;
  weather?: {
    temperature: string;
    condition: string;
    bestMonths: string;
  };
  thingsToDo?: ThingToDo[];
  nearbyAttractions?: NearbyAttraction[];
  gallery?: string[];
  faqs?: DestinationFaq[];
  coordinates?: {
    lat: number;
    lng: number;
  };
  popularTripsCount?: number;
}
