import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/ui/SmoothScroll";
import LoadingScreen from "@/components/ui/LoadingScreen";
import { WishlistProvider } from "@/lib/wishlist-context";
import { AuthProvider } from "@/lib/auth-context";
import { CartProvider } from "@/lib/cart-context";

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

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://sanchari.in"),
  title: "Sanchari | Count Memories, Not Years",
  description: "Curated premium travel experiences across Karnataka, Kerala and beyond. Count memories, not years.",
  icons: {
    icon: "/favicon.ico",
    apple: "/logo/official-logo.png",
  },
  openGraph: {
    title: "Sanchari | Count Memories, Not Years",
    description: "Curated premium travel experiences across India.",
    images: [{ url: "/images/hero/hero-sunrise.jpg" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans selection:bg-sanchari-gold selection:text-[#0F3D2E]">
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
