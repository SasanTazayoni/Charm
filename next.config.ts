import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/securityHeaders";

const isDev = process.env.NODE_ENV === "development";
const adminHeaders = [
  ...securityHeaders(isDev, false),
  { key: "Cache-Control", value: "no-store, max-age=0" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,

  cacheComponents: true,
  partialPrefetching: true,

  experimental: {
    globalNotFound: true,
  },

  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders(isDev, true) },
      { source: "/admin/:path*", headers: adminHeaders },
      { source: "/sr/admin/:path*", headers: adminHeaders },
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
