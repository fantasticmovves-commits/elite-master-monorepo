/** @type {import('next').NextConfig} */
const LEGACY_FRONTEND_ORIGIN = (
  process.env.LEGACY_FRONTEND_URL ||
  process.env.ADMIN_FRONTEND_URL ||
  "https://elite-master-frontend-production.up.railway.app"
).replace(/\/+$/, "");

const BACKEND_ORIGIN = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://elite-master-backend-production.up.railway.app"
).replace(/\/+$/, "");

const nextConfig = {
  experimental: {
    inlineCss: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/api/((?!revalidate(?:$|/)).*)",
          destination: `${BACKEND_ORIGIN}/api/$1`,
        },
        {
          source: "/admin",
          destination: `${LEGACY_FRONTEND_ORIGIN}/admin`,
        },
        {
          source: "/admin/:path*",
          destination: `${LEGACY_FRONTEND_ORIGIN}/admin/:path*`,
        },
        {
          source: "/static/:path*",
          destination: `${LEGACY_FRONTEND_ORIGIN}/static/:path*`,
        },
      ],
      fallback: [
        {
          source: "/api/((?!revalidate(?:$|/)).*)",
          destination: `${BACKEND_ORIGIN}/api/$1`,
        },
      ],
    };
  },
};

export default nextConfig;
