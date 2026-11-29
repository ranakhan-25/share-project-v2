
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  images: {
    unoptimized: true,
  },

  async rewrites() {
    const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5002").replace(/\/+$/, "");
    return [
      {
        source: "/realbizpro/api/v1/:path*",
        destination: `${apiBase}/realbizpro/api/v1/:path*`,
      },
    ];
  },

  // Imported dashboard pages are loosely typed.
  // Run npm run typecheck to review them.
  typescript: {
    ignoreBuildErrors: true,
  },

  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
