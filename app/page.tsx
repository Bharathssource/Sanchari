import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/home/Hero";
import SearchBar from "@/components/home/SearchBar";
import CategoryCards from "@/components/home/CategoryCards";
import FeaturedDestinations from "@/components/home/FeaturedDestinations";
import FeaturedOneDayTrips from "@/components/home/FeaturedOneDayTrips";
import FeaturedTwoDayTrips from "@/components/home/FeaturedTwoDayTrips";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import CtaBanner from "@/components/home/CtaBanner";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />
      
      <Hero />
      
      <SearchBar />

      <CategoryCards />
      
      <FeaturedDestinations />
      
      <FeaturedOneDayTrips />
      
      <FeaturedTwoDayTrips />
      
      <WhyChooseUs />
      
      <CtaBanner />
      
      <Footer />

      <FloatingWidgets />
    </main>
  );
}