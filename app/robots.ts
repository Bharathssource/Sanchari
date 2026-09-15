import type { MetadataRoute } from "next";

const BASE_URL = "https://sanchari-sage.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin/",
        "/admin",
        "/api/",
        "/login",
        "/signup",
        "/forgot-password",
        "/bookings",
        "/cart",
        "/wishlist",
        "/search",
        "/logo-preview",
        "/reviews",
        "/package/",
        "/cancellation-policy",
        "/privacy",
        "/terms",
      ],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
