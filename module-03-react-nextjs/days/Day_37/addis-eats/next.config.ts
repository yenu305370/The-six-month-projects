import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Explicitly set the root to your current project directory
    root: __dirname,
  },
};

export default nextConfig;