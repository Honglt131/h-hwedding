import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The floating dev badge sits over the page; keep dev renders identical to production.
  devIndicators: false,
};

export default nextConfig;
