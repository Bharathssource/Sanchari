import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import PromotionalNoticeBar from "@/components/home/PromotionalNoticeBar";
import CmsSectionRenderer from "@/components/cms/CmsSectionRenderer";
import {
  getUpcomingDepartures,
  getSpiritualTrips,
  getSunriseTrips,
  getOneDayTrips,
  getTwoDayTrips,
  getThreeDayTrips,
  getPackagesByCategory,
  getTripsByIds,
} from "@/lib/packages";
import {
  getHomepageSections,
  getHomepageHeroBanners,
  getHomepageBannerSettings,
  getPromotionalBanners,
  getSiteLogo,
  getNavigationItems,
  isBannerScheduledActive,
} from "@/lib/admin-cms";
import { Trip } from "@/types/trip";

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
    navItems,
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
    getNavigationItems(),
  ]);

  const sections = [...rawSections].sort((a, b) => a.order - b.order);
  const activeHeroSlides = heroBanners
    .filter((b) => isBannerScheduledActive({ isActive: b.isActive !== false, startDate: b.startDate, endDate: b.endDate }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const activeBanners = banners.filter((b) => isBannerScheduledActive(b));

  // Resolve trips for each section asynchronously
  const resolvedSections = await Promise.all(
    sections.map(async (section) => {
      let trips: Trip[] = [];

      // Check standard legacy sections
      if (section.type === "upcoming_departures" || section.id === "upcoming") {
        trips = upcomingTrips;
      } else if (section.type === "spiritual_trips" || section.id === "spiritual_one_day") {
        trips = spiritualTrips;
      } else if (
        section.type === "sunrise_treks" ||
        section.id === "sunrise" ||
        section.id === "sunrise_treks"
      ) {
        trips = sunriseTrips;
      } else if (section.type === "one_day_trips" || section.id === "one_day") {
        trips = oneDayTrips;
      } else if (section.type === "two_day_trips" || section.id === "two_day") {
        trips = twoDayTrips;
      } else if (section.type === "three_day_trips" || section.id === "three_day") {
        trips = threeDayTrips;
      } else if (
        section.type === "package_collection" ||
        section.type === "package_grid" ||
        section.type === "package_carousel"
      ) {
        // Dynamic Package Section: Category or Manual Selection
        if (section.selectionMode === "manual" && section.packageIds && section.packageIds.length > 0) {
          trips = await getTripsByIds(section.packageIds);
        } else if (section.categoryId) {
          trips = await getPackagesByCategory(section.categoryId);
        }
      }

      return { section, trips };
    })
  );

  return (
    <main className="relative min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      {/* Dynamic Header with Integrated Promotional Announcement Notice Banner & Dynamic Logo */}
      <Navbar
        noticeBar={<PromotionalNoticeBar banners={activeBanners} />}
        logoSrc={activePreviewLogo || siteLogo}
        logoHref={activePreviewLogo ? `/?preview_logo=${resolvedSearchParams?.preview_logo}` : "/"}
        navItems={navItems}
      />

      {/* Dynamic Homepage Sections */}
      {resolvedSections.map(({ section, trips }) => (
        <CmsSectionRenderer
          key={section.id}
          section={section}
          resolvedTrips={trips}
          heroSlides={activeHeroSlides}
          autoSlideInterval={bannerSettings.autoSlideInterval}
        />
      ))}

      <Footer
        logoSrc={activePreviewLogo || siteLogo}
        logoHref={activePreviewLogo ? `/?preview_logo=${resolvedSearchParams?.preview_logo}` : "/"}
      />
      <FloatingWidgets />
    </main>
  );
}
