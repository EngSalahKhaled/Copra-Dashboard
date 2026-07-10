/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['tizkltrmfjtoemkvdwjr.supabase.co'],
    unoptimized: true
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts']
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        ignored: [
          '**/node_modules/**',
          '**/frontend/**',
          '**/backend/**'
        ]
      };
    }
    return config;
  }
};

module.exports = nextConfig;
