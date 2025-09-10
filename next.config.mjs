/** @type {import('next').NextConfig} */
const nextConfig = {
  // Removed ignoreDuringBuilds to ensure code quality in production
  // Removed unoptimized images for better performance
  experimental: {
    turbo: {
      // Turbopack optimizations
    },
  },
};

export default nextConfig;
