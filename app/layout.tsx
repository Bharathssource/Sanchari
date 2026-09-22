import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { headers, cookies } from "next/headers";
import "./globals.css";
import SmoothScroll from "@/components/ui/SmoothScroll";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { WishlistProvider } from "@/lib/wishlist-context";
import { AuthProvider } from "@/lib/auth-context";
import { CartProvider } from "@/lib/cart-context";
import { getMaintenanceSettings, MaintenanceSettings, getSiteLogo } from "@/lib/admin-cms";
import MaintenanceScreen from "@/components/ui/MaintenanceScreen";
import MaintenanceAdminBanner from "@/components/ui/MaintenanceAdminBanner";
import { ADMIN_COOKIE_NAME } from "@/middleware";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
});

export async function generateMetadata(): Promise<Metadata> {
  let siteLogo = "/logo-preview/logo-option-3.png";
  try {
    siteLogo = await getSiteLogo();
  } catch {
    // Keep default
  }

  const baseUrl = "https://sancharix.in";
  const logoUrl = `${baseUrl}/logo-preview/logo-option-3.png`;

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "SANCHARI",
    alternateName: "SANCHARIX",
    url: baseUrl,
    logo: logoUrl,
    sameAs: [
      "https://www.instagram.com/sancharix.in/"
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+91-99864-25593",
      contactType: "customer service",
      availableLanguage: ["English", "Hindi", "Kannada"],
    },
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "SANCHARI",
    alternateName: "SANCHARIX",
    url: baseUrl,
    publisher: {
      "@type": "Organization",
      name: "SANCHARI",
      alternateName: "SANCHARIX",
      url: baseUrl,
      logo: logoUrl,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${baseUrl}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [organizationSchema, websiteSchema],
  };

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: "Sanchari | Count Memories, Not Years",
      template: "%s | Sanchari",
    },
    description: "Curated premium travel experiences across Karnataka, Kerala and beyond. Count memories, not years.",
    icons: {
      icon: "/favicon.ico",
      apple: siteLogo || "/logo-preview/logo-option-3.png",
    },
    openGraph: {
      type: "website",
      url: baseUrl,
      title: "Sanchari | Count Memories, Not Years",
      description: "Curated premium travel experiences across India.",
      siteName: "Sanchari",
      images: [
        {
          url: `${baseUrl}/images/hero/hero-sunrise.jpg`,
          width: 1200,
          height: 630,
          alt: "Sanchari Travel Experiences",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Sanchari | Count Memories, Not Years",
      description: "Curated premium travel experiences across India.",
      images: [`${baseUrl}/images/hero/hero-sunrise.jpg`],
    },
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: baseUrl,
    },
    other: {
      "script:ld+json": JSON.stringify(structuredData),
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const pathname = headerStore.get("x-pathname") || "";
  const hasAdminCookie = Boolean(cookieStore.get(ADMIN_COOKIE_NAME)?.value);

  const isAdminRoute = pathname.startsWith("/admin") || pathname.startsWith("/api/v1/admin");

  let maintenance: MaintenanceSettings = {
    enabled: false,
    heading: "Scheduled Experience Upgrades in Progress",
    message: "Sanchari is undergoing routine platform enhancement to bring you an even better travel booking experience. We will be back online shortly.",
    expectedReturn: "",
  };

  let currentSiteLogo = "/logo-preview/logo-option-3.png";
  try {
    maintenance = await getMaintenanceSettings();
  } catch {
    // Keep default
  }

  try {
    currentSiteLogo = await getSiteLogo();
  } catch {
    // Keep default
  }

  const showMaintenance = maintenance.enabled && !isAdminRoute && !hasAdminCookie;
  const showAdminBanner = maintenance.enabled && !isAdminRoute && hasAdminCookie;

  if (showMaintenance) {
    return (
      <html
        lang="en"
        className={`${inter.variable} ${playfair.variable} h-full antialiased`}
      >
        <body className="min-h-full flex flex-col font-sans">
          <MaintenanceScreen settings={maintenance} siteLogo={currentSiteLogo} />
        </body>
      </html>
    );
  }

  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans selection:bg-sanchari-gold selection:text-[#0F3D2E]">
        {showAdminBanner && <MaintenanceAdminBanner />}
        <AuthProvider>
          <WishlistProvider>
            <CartProvider>
              <LoadingScreen />
              <SmoothScroll>
                {children}
              </SmoothScroll>
            </CartProvider>
          </WishlistProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
