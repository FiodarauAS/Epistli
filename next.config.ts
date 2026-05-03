import type { NextConfig } from "next";

const isCapacitorBuild = process.env.CAPACITOR_BUILD === "1";

const nextConfig: NextConfig = {
  turbopack: {},
  ...(isCapacitorBuild && {
    output: "export",
    images: { unoptimized: true },
    // Trailing slash required so Capacitor file:// paths resolve correctly
    trailingSlash: true,
  }),
};

export default nextConfig;
