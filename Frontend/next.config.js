/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: __dirname,
  // A production build must not overwrite a running development server's files.
  distDir: process.env.NODE_ENV === 'development' ? (process.env.BOOKSTAY_DEV_DIST || '.next-dev') : '.next',
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
};

module.exports = nextConfig;
