/** @type {import('next').NextConfig} */
const path = require('path');

const nextConfig = {
  // Let Next.js optimize images (WebP/AVIF conversion, responsive srcsets, lazy loading)
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    // Allow external image domains (S3/Garage uploads)
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
  poweredByHeader: false,
  // Proper cache headers: long-lived for static assets, no-store only for HTML pages
  async headers() {
    return [
      // Static Next.js build assets — cache forever (they have content hashes)
      {
        source: '/_next/static/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      // Public images — cache for 7 days
      {
        source: '/images/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' },
        ],
      },
      // Uploaded product images — cache for 30 days
      {
        source: '/uploads/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' },
        ],
      },
      // API routes — no cache
      {
        source: '/api/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
      // HTML pages — revalidate on each visit but serve stale while revalidating
      {
        source: '/((?!_next/static|_next/image|images|uploads|api).*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
        ],
      },
    ];
  },
  webpack(config, { isServer }) {
    config.resolve.alias['@'] = path.join(__dirname, 'src');
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false, net: false, tls: false, dns: false,
        child_process: false, buffer: false, stream: false,
        crypto: false, os: false, path: false, http: false,
        https: false, zlib: false, util: false, url: false,
        querystring: false, events: false, assert: false,
        constants: false, timers: false, string_decoder: false,
        punycode: false, process: false,
      };
    }
    return config;
  },
};

module.exports = nextConfig;
