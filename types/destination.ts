export interface Destination {
  id: string;
  title: string;
  location: string;
  duration: string;
  price: number;
  rating: number;
  image: string;
  description: string;
  popularTripsCount?: number;
}
