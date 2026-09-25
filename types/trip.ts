export interface ItineraryItem {
  time: string;
  title: string;
  description: string;
}

export interface PickupLocationItem {
  location: string;
  time: string;
  mapUrl?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Trip {
  id: string;
  slug: string;
  title: string;
  location: string;
  region: string;
  duration: string;
  reportingTime?: string;
  departureTime?: string;
  returnTime?: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  rating: number;
  reviewCount: number;
  image: string;
  gallery?: string[];
  badge?: string;
  seatsLeft?: number;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  adventureType: string;
  category: 'one-day' | 'two-day' | 'three-day' | 'sunrise' | 'upcoming';
  subCategory?: 'standard' | 'spiritual' | 'sunrise';
  isSpiritual?: boolean;
  isSunrise?: boolean;
  pickup: string[];
  pickupLocationsList?: PickupLocationItem[];
  mealsIncluded: boolean;
  transportIncluded: boolean;
  guideIncluded?: boolean;
  highlights: string[];
  description: string;
  longDescription?: string;
  itinerary?: ItineraryItem[];
  inclusions?: string[];
  exclusions?: string[];
  thingsToCarry?: string[];
  activityLocation?: string;
  distanceFromBangalore?: string;
  activityDuration?: string;
  aboutTrip?: string;
  droppingPoints?: string[];
  notes?: string[];
  faqs?: FaqItem[];
  reviews?: ReviewItem[];
  minAge?: string;
  tax?: string;
  coverage?: string[];
  featuresList?: string[];
  hideReviews?: boolean;
  startingDay?: string;
  endDay?: string;
  startTime?: string;
  endTime?: string;
  trekDistance?: string;
  height?: string;
  trekDifficulty?: string;
  weekdayRequirement?: string;
  droppingPointMapUrl?: string;
  river?: string;
  additionalChargeNotice?: string;
  metaTitle?: string;
  metaDescription?: string;
}
