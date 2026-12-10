import type { NextConfig } from "next";

if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_API_BASE_URL) {
  throw new Error("NEXT_PUBLIC_API_BASE_URL must be set for production builds.");
}

const backendProxyUrl = process.env.BACKEND_PROXY_URL?.replace(/\/+$/, "");

if (process.env.VERCEL_ENV === "production" && !backendProxyUrl) {
  throw new Error("BACKEND_PROXY_URL must be set for Vercel production builds.");
}

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    if (!backendProxyUrl) return [];

    return {
      beforeFiles: [
        {
          source: "/api/:path*",
          destination: `${backendProxyUrl}/api/:path*`,
        },
        {
          source: "/oauth2/:path*",
          destination: `${backendProxyUrl}/oauth2/:path*`,
        },
        {
          source: "/login/oauth2/:path*",
          destination: `${backendProxyUrl}/login/oauth2/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
