 /** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: __dirname,
  // A production build must not overwrite a running development server's files.
  distDir: process.env.NODE_ENV === 'development' ? (process.env.BOOKSTAY_DEV_DIST || '.next-dev') : '.next',
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  async redirects() {
    const shared = process.env.BOOKSTAY_SHARED_INVENTORY === '1';
    const redirects = [{ source: '/villas', destination: shared ? '/shared-stays' : '/stays', permanent: !shared }];
    if (shared) {
      redirects.push(
        { source: '/stays', destination: '/shared-stays', permanent: false },
        { source: '/property/:id', destination: '/shared-stays?property=:id', permanent: false },
        { source: '/checkout/:id', destination: '/shared-stays?property=:id', permanent: false },
      );
    }
    return redirects;
  },
};

module.exports = nextConfig;
