import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/home/Hero";
import SearchBar from "@/components/home/SearchBar";
import CategoryCards from "@/components/home/CategoryCards";
import FeaturedDestinations from "@/components/home/FeaturedDestinations";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import CtaBanner from "@/components/home/CtaBanner";
import Footer from "@/components/layout/Footer";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-sanchari-bg text-sanchari-text">
      <Navbar />
      
      <Hero />
      
      <div className="relative z-40 -mt-10">
        <SearchBar />
      </div>

      <CategoryCards />
      
      <FeaturedDestinations />
      
      <WhyChooseUs />
      
      <CtaBanner />
      
      <Footer />
    </main>
  );
}