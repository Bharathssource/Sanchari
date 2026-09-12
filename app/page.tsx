import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/home/Hero";
import CategoryCards from "@/components/home/CategoryCards";
import FeaturedUpcomingDepartures from "@/components/home/FeaturedUpcomingDepartures";
import FeaturedSpiritualTrips from "@/components/home/FeaturedSpiritualTrips";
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
  getSpiritualTrips,
  getSunriseTrips,
  getOneDayTrips,
  getTwoDayTrips,
  getThreeDayTrips,
} from "@/lib/packages";
import {
  getHomepageSections,
  getHomepageHeroBanners,
  getHomepageBannerSettings,
  getPromotionalBanners,
  getSiteLogo,
} from "@/lib/admin-cms";

export const dynamic = "force-dynamic";

export default async function Home(props?: {
  searchParams?: Promise<{ preview_logo?: string }>;
}) {
  const resolvedSearchParams = props?.searchParams ? await props.searchParams : undefined;
  let activePreviewLogo: string | undefined = undefined;
  if (resolvedSearchParams?.preview_logo === "2") {
    activePreviewLogo = "/logo-preview/logo-option-2.png";
  } else if (resolvedSearchParams?.preview_logo === "3") {
    activePreviewLogo = "/logo-preview/logo-option-3.png";
  } else if (resolvedSearchParams?.preview_logo === "1") {
    activePreviewLogo = "/logo-preview/logo-option-1.png";
  }
  const [
    upcomingTrips,
    spiritualTrips,
    sunriseTrips,
    oneDayTrips,
    twoDayTrips,
    threeDayTrips,
    rawSections,
    heroBanners,
    bannerSettings,
    banners,
    siteLogo,
  ] = await Promise.all([
    getUpcomingDepartures(),
    getSpiritualTrips(),
    getSunriseTrips(),
    getOneDayTrips(),
    getTwoDayTrips(),
    getThreeDayTrips(),
    getHomepageSections(),
    getHomepageHeroBanners(),
    getHomepageBannerSettings(),
    getPromotionalBanners(),
    getSiteLogo(),
  ]);

  const sections = [...rawSections].sort((a, b) => a.order - b.order);
  const activeHeroSlides = heroBanners
    .filter((b) => b.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const activeBanners = banners.filter((b) => b.isActive);

  // Check if sections already contains individual package sections
  const hasGranularSections = sections.some(
    (s) =>
      s.id === "upcoming" ||
      s.id === "spiritual_one_day" ||
      s.id === "sunrise" ||
      s.id === "sunrise_treks" ||
      s.id === "one_day" ||
      s.id === "two_day" ||
      s.id === "three_day"
  );

  return (
    <main className="relative min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      {/* Dynamic Header with Integrated Promotional Announcement Notice Banner & Dynamic Logo */}
      <Navbar
        noticeBar={<PromotionalNoticeBar banners={activeBanners} />}
        logoSrc={activePreviewLogo || siteLogo}
        logoHref={activePreviewLogo ? `/?preview_logo=${resolvedSearchParams?.preview_logo}` : "/"}
      />

      {/* Dynamic Homepage Sections */}
      {sections.map((section) => {
        if (!section.isVisible) return null;

        switch (section.id) {
          case "hero":
            return (
              <div key={section.id}>
                <HomepageVideo />
                <Hero
                  slides={activeHeroSlides}
                  autoSlideInterval={bannerSettings.autoSlideInterval}
                />
              </div>
            );

          case "categories":
            return (
              <div key={section.id}>
                <CategoryCards />
              </div>
            );

          case "explore":
            // Backward compatibility for legacy explore section
            return (
              <div key={section.id}>
                <CategoryCards />
                {!hasGranularSections && (
                  <>
                    <FeaturedUpcomingDepartures trips={upcomingTrips} />
                    <FeaturedSpiritualTrips trips={spiritualTrips} />
                    <FeaturedSunriseTreks trips={sunriseTrips} />
                    <FeaturedOneDayTrips trips={oneDayTrips} />
                    <FeaturedTwoDayTrips trips={twoDayTrips} />
                    <FeaturedThreeDayTrips trips={threeDayTrips} />
                  </>
                )}
              </div>
            );

          case "upcoming":
            return (
              <FeaturedUpcomingDepartures key={section.id} trips={upcomingTrips} />
            );

          case "spiritual_one_day":
            return (
              <FeaturedSpiritualTrips key={section.id} trips={spiritualTrips} />
            );

          case "sunrise":
          case "sunrise_treks":
            return (
              <FeaturedSunriseTreks key={section.id} trips={sunriseTrips} />
            );

          case "one_day":
            return (
              <FeaturedOneDayTrips key={section.id} trips={oneDayTrips} />
            );

          case "two_day":
            return (
              <FeaturedTwoDayTrips key={section.id} trips={twoDayTrips} />
            );

          case "three_day":
            return (
              <FeaturedThreeDayTrips key={section.id} trips={threeDayTrips} />
            );

          case "promo_banner":
            return (
              <div key={section.id}>
                <CustomizedTripsSection />
                <CtaBanner />
              </div>
            );

          case "search":
            // Integrated inside Hero / SearchBar by default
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

      <Footer
        logoSrc={activePreviewLogo || siteLogo}
        logoHref={activePreviewLogo ? `/?preview_logo=${resolvedSearchParams?.preview_logo}` : "/"}
      />
      <FloatingWidgets />
    </main>
  );
}
