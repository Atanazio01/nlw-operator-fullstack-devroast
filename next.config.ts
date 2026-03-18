import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["localhost", "192.168.15.112"],
  cacheComponents: true,
  cacheLife: {
    hourly: {
      stale: 3600,
      revalidate: 3600,
      expire: 7200,
    },
  },
  serverExternalPackages: ["@takumi-rs/core"],
};

export default nextConfig;
