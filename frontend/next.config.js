/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Self-contained server bundle for the Docker image.
  output: 'standalone',
  // Monorepo has a root lockfile too; pin tracing to this app to silence the
  // "multiple lockfiles" inference warning.
  outputFileTracingRoot: __dirname,
  images: {
    // Allow the seeded Unsplash product images.
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'via.placeholder.com' },
    ],
  },
};

module.exports = nextConfig;
