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
import PromotionalNoticeBar from "@/components/home/PromotionalNoticeBar";
import {
  getUpcomingDepartures,
  getSunriseTrips,
  getOneDayTrips,
  getTwoDayTrips,
  getThreeDayTrips,
} from "@/lib/packages";
import { getHomepageSections, getPromotionalBanners } from "@/lib/admin-cms";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [
    upcomingTrips,
    sunriseTrips,
    oneDayTrips,
    twoDayTrips,
    threeDayTrips,
    rawSections,
    banners,
  ] = await Promise.all([
    getUpcomingDepartures(),
    getSunriseTrips(),
    getOneDayTrips(),
    getTwoDayTrips(),
    getThreeDayTrips(),
    getHomepageSections(),
    getPromotionalBanners(),
  ]);

  const sections = [...rawSections].sort((a, b) => a.order - b.order);
  const activeBanners = banners.filter((b) => b.isActive);

  return (
    <main className="relative min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      {/* Dynamic Header with Integrated Promotional Announcement Notice Banner */}
      <Navbar noticeBar={<PromotionalNoticeBar banners={activeBanners} />} />

      {/* Dynamic Homepage Sections */}
      {sections.map((section) => {
        if (!section.isVisible) return null;

        switch (section.id) {
          case "hero":
            return (
              <div key={section.id}>
                <HomepageVideo />
                <Hero />
              </div>
            );

          case "explore":
            return (
              <div key={section.id}>
                <CategoryCards />
                {sections.find((s) => s.id === "upcoming")?.isVisible !== false && (
                  <FeaturedUpcomingDepartures trips={upcomingTrips} />
                )}
                <FeaturedSunriseTreks trips={sunriseTrips} />
                <FeaturedOneDayTrips trips={oneDayTrips} />
                <FeaturedTwoDayTrips trips={twoDayTrips} />
                <FeaturedThreeDayTrips trips={threeDayTrips} />
              </div>
            );

          case "upcoming":
            // Positioned directly after Explore by Travel Style and before Sunrise Treks
            return null;

          case "promo_banner":
            return (
              <div key={section.id}>
                <CustomizedTripsSection />
                <CtaBanner />
              </div>
            );

          case "search":
            // Integrated inside Hero by default
            return null;

          default:
            return (
              <section
                key={section.id}
                className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
              >
                <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#0F3D2E]/10 shadow-xs text-center space-y-3">
                  {section.badge && (
                    <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                      {section.badge}
                    </span>
                  )}
                  <h2 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E]">
                    {section.title}
                  </h2>
                  {section.description && (
                    <p className="text-sm text-gray-600 max-w-xl mx-auto">
                      {section.description}
                    </p>
                  )}
                </div>
              </section>
            );
        }
      })}

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
