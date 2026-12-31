import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: {},
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
  async redirects() {
    return [
      // Bookmarks of pages that "Drops" and "What to cook" replaced
      { source: "/vendor/:email/:page(orders|prepare|ready)", destination: "/vendor/:email/manifest", permanent: false },
      // Customers have no wallet: they pay by card or transfer, and refunds go back the same way
      { source: "/customer/wallet", destination: "/customer/profile", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // A new version has to reach installed apps right away
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache" }],
      },
      {
        source: '/(.*)',
        headers: [
          {
            // Allows Vercel to render the preview iframe on the dashboard
            key: 'X-Frame-Options',
            value: 'ALLOWALL',
          },
          {
            // Explicitly whitelist Vercel domains for embedding
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self' https://vercel.com https://*.vercel.app;",
          }
        ],
      },
    ];
  },
};

export default nextConfig;
