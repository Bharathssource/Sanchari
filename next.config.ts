import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/upcoming-departures",
        destination: "/upcoming",
        permanent: false,
      },
      {
        source: "/spiritual-one-day-trips",
        destination: "/#spiritual-one-day",
        permanent: false,
      },
      {
        source: "/spiritual-trips",
        destination: "/#spiritual-one-day",
        permanent: false,
      },
      {
        source: "/terms",
        destination: "/terms-and-conditions",
        permanent: true,
      },
      {
        source: "/privacy",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/cancellation-policy",
        destination: "/cancellation-refund",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
