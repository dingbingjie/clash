import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    typedRoutes: false,
  },
  transpilePackages: [
    "@yueyu/shared",
    "@yueyu/ai",
    "@yueyu/ocr",
    "@yueyu/safety",
  ],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "*.aliyuncs.com" },
    ],
  },
};

export default nextConfig;
