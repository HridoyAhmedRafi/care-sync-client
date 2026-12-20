import type { NextConfig } from "next";

const PRODUCTION_API_URL = "https://care-sync-server-iota.vercel.app";
const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL ?? PRODUCTION_API_URL
).replace(/\/+$/, "");
const isVercelProduction = process.env.VERCEL_ENV === "production";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async rewrites() {
    if (!isVercelProduction) {
      return [];
    }

    return [
      {
        source: "/api/auth/:path*",
        destination: `${apiBaseUrl}/api/auth/:path*`,
      },
    ];
  },
};

export default nextConfig;
