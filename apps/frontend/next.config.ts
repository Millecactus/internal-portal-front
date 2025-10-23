import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: '**',
        port: '',
        pathname: '/**',
      },
    ],
  },
  // Configuration pour les images statiques
  assetPrefix: process.env.NODE_ENV === 'production' ? '' : '',
  // S'assurer que les images statiques sont servies correctement
  trailingSlash: false,
};

export default nextConfig;
