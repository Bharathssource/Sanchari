import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import CmsSectionRenderer from "@/components/cms/CmsSectionRenderer";
import { getCustomPageBySlug, getNavigationItems, CmsSection } from "@/lib/admin-cms";
import { getPackagesByCategory, getTripsByIds } from "@/lib/packages";
import { Trip } from "@/types/trip";

export const dynamic = "force-dynamic";

const RESERVED_SLUGS = [
  "admin",
  "api",
  "auth",
  "login",
  "signup",
  "search",
  "upcoming",
  "one-day-trips",
  "two-day-trips",
  "three-day-trips",
  "sunrise-treks",
  "destinations",
  "cart",
  "wishlist",
  "bookings",
  "contact",
  "cancellation-refund",
  "cancellation-policy",
  "privacy",
  "privacy-policy",
  "terms",
  "terms-and-conditions",
  "reviews",
  "forgot-password",
  "package",
  "logo-preview",
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (RESERVED_SLUGS.includes(slug)) {
    return {};
  }

  const page = await getCustomPageBySlug(slug);
  if (!page) {
    return {
      title: "Page Not Found | Sanchari",
    };
  }

  const title = page.seoTitle || `${page.title} | Sanchari`;
  const description =
    page.metaDescription ||
    page.content?.slice(0, 160) ||
    `Explore ${page.title} with Sanchari - Wander, Discover, Connect.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: page.ogImage ? [{ url: page.ogImage }] : [{ url: "/images/hero/hero-sunrise.jpg" }],
    },
    alternates: {
      canonical: page.canonicalUrl || undefined,
    },
  };
}

export default async function CustomCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (RESERVED_SLUGS.includes(slug)) {
    notFound();
  }

  const [pageData, navItems] = await Promise.all([
    getCustomPageBySlug(slug),
    getNavigationItems(),
  ]);

  if (!pageData || pageData.isPublished === false) {
    notFound();
  }

  const hasSections = Array.isArray(pageData.sections) && pageData.sections.length > 0;

  // Resolve trips for any section in the custom page
  let resolvedSections: Array<{ section: CmsSection; trips: Trip[] }> = [];
  if (hasSections && pageData.sections) {
    resolvedSections = await Promise.all(
      pageData.sections.map(async (section) => {
        let trips: Trip[] = [];
        if (
          section.type === "package_collection" ||
          section.type === "package_grid" ||
          section.type === "package_carousel"
        ) {
          if (section.selectionMode === "manual" && section.packageIds && section.packageIds.length > 0) {
            trips = await getTripsByIds(section.packageIds);
          } else if (section.categoryId) {
            trips = await getPackagesByCategory(section.categoryId);
          }
        }
        return { section, trips };
      })
    );
  }

  return (
    <main className="min-h-screen bg-[#F6F5F0] text-[#0F3D2E] flex flex-col justify-between selection:bg-sanchari-gold selection:text-[#0F3D2E] overflow-x-hidden">
      <Navbar navItems={navItems} />

      {hasSections ? (
        <div className="pt-24 sm:pt-28 pb-16 flex-1 w-full">
          {/* Page Header */}
          <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
              Sanchari Expeditions
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-[#0F3D2E] tracking-tight">
              {pageData.title}
            </h1>
          </header>

          {/* Dynamic Sections */}
          {resolvedSections.map(({ section, trips }) => (
            <CmsSectionRenderer
              key={section.id}
              section={section}
              resolvedTrips={trips}
            />
          ))}
        </div>
      ) : (
        /* Legacy Text Content Layout */
        <article className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 flex-1">
          <div className="bg-white rounded-3xl p-6 sm:p-10 md:p-14 border border-[#0F3D2E]/10 shadow-sm space-y-6">
            <header className="border-b border-gray-100 pb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                Sanchari
              </span>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-[#0F3D2E] tracking-tight mt-1">
                {pageData.title}
              </h1>
              {pageData.lastUpdated && (
                <p className="text-xs text-gray-400 mt-2">
                  Last updated: {pageData.lastUpdated}
                </p>
              )}
            </header>

            <div className="prose max-w-none text-gray-700 text-sm sm:text-base leading-relaxed whitespace-pre-wrap font-sans">
              {pageData.content}
            </div>
          </div>
        </article>
      )}

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
