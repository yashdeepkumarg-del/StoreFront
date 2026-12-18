import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Allow access to remote image placeholder.
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**', // This allows any path under the hostname
      },
    ],
  },
  output: 'standalone',
  transpilePackages: ['motion'],
  experimental: {
    optimizePackageImports: ['lucide-react', 'motion'],
  },
  async redirects() {
    return [
      { source: '/', destination: '/admin/dashboard', permanent: false },
      { source: '/menu', destination: '/admin/dashboard', permanent: false },
      { source: '/shop', destination: '/admin/dashboard', permanent: false },
      { source: '/cart', destination: '/admin/pos/billing', permanent: false },
      { source: '/checkout', destination: '/admin/pos/billing', permanent: false },
      { source: '/orders', destination: '/admin/pos/orders', permanent: false },
      { source: '/profile', destination: '/admin/dashboard', permanent: false },
      { source: '/about', destination: '/admin/dashboard', permanent: false },
      { source: '/contact', destination: '/admin/dashboard', permanent: false },
      { source: '/reservation', destination: '/admin/dashboard', permanent: false },
      { source: '/admin/cms/:path*', destination: '/admin/dashboard', permanent: false },
      { source: '/admin/kitchen/completed-orders', destination: '/admin/pos/order-history', permanent: false },
      { source: '/admin/kitchen/:path*', destination: '/admin/pos/orders', permanent: false },
      { source: '/admin/dining/:path*', destination: '/admin/dashboard', permanent: false },
      { source: '/admin/inventory/recipes', destination: '/admin/inventory/ingredients', permanent: false },
      { source: '/admin/settings/kot', destination: '/admin/settings/printers', permanent: false },
    ];
  },
  webpack: (config, {dev}) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;
