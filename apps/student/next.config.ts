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
};

export default nextConfig;
