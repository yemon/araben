/** @type {import('next').NextConfig} */
const nextConfig = {
  // Removed output: 'export' to enable dynamic routes and API routes for trace game
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
  // The recitation player used to be a standalone page in a frame.
  async redirects() {
    return [
      { source: '/quran-letter-by-letter/:path*', destination: '/quran/', permanent: true },
    ];
  },
  // Pin workspace root so Next doesn't pick a parent lockfile it might find.
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
