/** @type {import('next').NextConfig} */
const nextConfig = {
  // Removed output: 'export' to enable dynamic routes and API routes for trace game
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
  // The service worker must never be cached, or a fix to it can't reach
  // visitors who already have it.
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ];
  },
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
