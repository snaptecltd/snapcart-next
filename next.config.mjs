/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  distDir: process.env.NEXT_DIST_DIR || '.next',

  output: 'standalone',
  basePath: '',

  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        pathname: "/snapcart/storage/**",
      },
      {
        protocol: "https",
        hostname: "admin.snapkart.com.bd",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "admin.snapkart.com.bd",
        pathname: "/**",
      },
    ],
    unoptimized: process.env.NODE_ENV === 'production',
  },

  reactStrictMode: true,
  staticPageGenerationTimeout: 120,

  experimental: {},

  // IMPORTANT
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'rsm.com.bd', // change domain here
          },
        ],
        destination: 'https://www.rsm.com.bd/:path*',
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
        ],
      },
    ];
  },
};

export default nextConfig;
