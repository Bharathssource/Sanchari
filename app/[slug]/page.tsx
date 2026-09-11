import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";

export const dynamic = "force-dynamic";

interface CustomPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  isPublished?: boolean;
  lastUpdated?: string;
}

export default async function CustomCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Reserved prefixes that should not be handled by dynamic CMS pages
  const reservedSlugs = [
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
  ];

  if (reservedSlugs.includes(slug)) {
    notFound();
  }

  let pageData: CustomPage | null = null;

  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "custom_website_pages" },
    });

    if (setting?.value) {
      const pages: CustomPage[] = JSON.parse(setting.value);
      const match = pages.find((p) => p.slug === slug);
      if (match && (match.isPublished !== false)) {
        pageData = match;
      }
    }
  } catch (error) {
    console.error("Failed to load CMS custom page:", error);
  }

  if (!pageData) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#F6F5F0] text-[#0F3D2E] flex flex-col justify-between selection:bg-sanchari-gold selection:text-[#0F3D2E]">
      <Navbar />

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

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
