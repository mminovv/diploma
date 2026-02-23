import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: process.env.VERCEL === "1",
  },
};

export default nextConfig;
