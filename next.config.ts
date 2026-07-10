import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the local preview/dev harness (served from 127.0.0.1) to load
  // Next.js dev resources (/_next/*), which is required for client hydration.
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
