import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/securityHeaders";

const noStore = [{ key: "Cache-Control", value: "no-store, max-age=0" }];

const nextConfig: NextConfig = {
  reactCompiler: true,

  cacheComponents: true,
  partialPrefetching: true,

  experimental: {
    globalNotFound: true,
  },

  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders(process.env.NODE_ENV === "development") },
      { source: "/admin/:path*", headers: noStore },
      { source: "/sr/admin/:path*", headers: noStore },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
};

export default nextConfig;
