/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  distDir: process.env.NEXT_DIST_DIR || '.next',

  // Important: Add output standalone for better production deployment
  output: 'standalone',
  
  // Add basePath if needed (usually empty)
  basePath: '',
  
  // Images configuration - add your production domain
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
    // Allow unoptimized images if needed
    unoptimized: process.env.NODE_ENV === 'production',
  },
  
  // Add these for better production performance
  // swcMinify: true,
  reactStrictMode: true,
  
  // Increase timeout for static generation
  staticPageGenerationTimeout: 120,
  
  // Disable turbopack in production for stability
  experimental: {
  },
  
  // Add headers for better caching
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
