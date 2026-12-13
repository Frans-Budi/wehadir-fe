import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  typedRoutes: true,
  allowedDevOrigins: ["192.168.1.8"],
  // Production Docker deployment (Coolify): minimal standalone server
  output: "standalone",
  async rewrites() {
    const target = process.env.API_PROXY_TARGET ?? "http://localhost:3001";
    return [
      {
        source: "/api/:path*",
        destination: `${target}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
