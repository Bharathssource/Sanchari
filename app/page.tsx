import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/home/Hero";
import CategoryCards from "@/components/home/CategoryCards";
import FeaturedUpcomingDepartures from "@/components/home/FeaturedUpcomingDepartures";
import FeaturedSunriseTreks from "@/components/home/FeaturedSunriseTreks";
import FeaturedOneDayTrips from "@/components/home/FeaturedOneDayTrips";
import FeaturedTwoDayTrips from "@/components/home/FeaturedTwoDayTrips";
import FeaturedThreeDayTrips from "@/components/home/FeaturedThreeDayTrips";
import HomepageVideo from "@/components/home/HomepageVideo";
import CustomizedTripsSection from "@/components/home/CustomizedTripsSection";
import CtaBanner from "@/components/home/CtaBanner";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import {
  getUpcomingDepartures,
  getSunriseTrips,
  getOneDayTrips,
  getTwoDayTrips,
  getThreeDayTrips,
} from "@/lib/packages";

export default async function Home() {
  const [
    upcomingTrips,
    sunriseTrips,
    oneDayTrips,
    twoDayTrips,
    threeDayTrips,
  ] = await Promise.all([
    getUpcomingDepartures(),
    getSunriseTrips(),
    getOneDayTrips(),
    getTwoDayTrips(),
    getThreeDayTrips(),
  ]);

  return (
    <main className="relative min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />
      
      <HomepageVideo />

      <Hero />

      {/* Explore by Travel Style */}
      <CategoryCards />
      
      {/* UPCOMING DEPARTURES (Positioned right after Travel Style and before Sunrise Treks) */}
      <FeaturedUpcomingDepartures trips={upcomingTrips} />

      {/* 1. SUNRISE TREKS */}
      <FeaturedSunriseTreks trips={sunriseTrips} />

      {/* 2. ONE DAY TRIPS */}
      <FeaturedOneDayTrips trips={oneDayTrips} />
      
      {/* 3. TWO DAY TRIPS */}
      <FeaturedTwoDayTrips trips={twoDayTrips} />

      {/* 4. THREE DAY TRIPS */}
      <FeaturedThreeDayTrips trips={threeDayTrips} />

      {/* 5. CUSTOMIZED TRIPS / BANNER SECTION */}
      <CustomizedTripsSection />
      
      <CtaBanner />

      <Footer />

      <FloatingWidgets />
    </main>
  );
}