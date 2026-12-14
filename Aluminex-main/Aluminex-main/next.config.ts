import type { NextConfig } from "next";

// Alumnex is served under /alumnex (www.thecampusnova.com/alumnex proxies to this app), so every page,
// _next asset, static file and /api route lives under the /alumnex basePath.
const basePath = "/alumnex";

const nextConfig: NextConfig = {
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  devIndicators: false,
  images: {
    minimumCacheTTL: 2592000,
    qualities: [75, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "*.blob.vercel-storage.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/",
        destination: "/alumnex",
        basePath: false,
        permanent: false,
      },
      // The Admin Portal lives at /alumnex/admin (basePath); keep the bare /admin URL working.
      {
        source: "/admin",
        destination: "/alumnex/admin",
        basePath: false,
        permanent: false,
      },
      {
        source: "/admin/:path*",
        destination: "/alumnex/admin/:path*",
        basePath: false,
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'self' https://www.thecampusnova.com https://thecampusnova.com https://*.thecampusnova.com http://localhost:3000 http://localhost:3001;",
          },
          {
            key: "Access-Control-Allow-Origin",
            value: "https://www.thecampusnova.com",
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET, POST, PUT, DELETE, OPTIONS, PATCH",
          },
          {
            key: "Access-Control-Allow-Headers",
            value:
              "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization",
          },
          {
            key: "Access-Control-Allow-Credentials",
            value: "true",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
