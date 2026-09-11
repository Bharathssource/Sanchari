import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/upcoming-departures",
        destination: "/upcoming",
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
