/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  // Admin stays on CRA — optional rewrite if you host both on one domain later
  async rewrites() {
    return [];
  },
};

export default nextConfig;
