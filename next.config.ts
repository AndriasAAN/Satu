
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
       {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
      },
      {
        protocol: 'https',
        hostname: 'scontent.fplm4-1.fna.fbcdn.net',
      },
      {
        protocol: 'https',
        hostname: 'web.okukab.go.id',
      },
      {
        protocol: 'https',
        hostname: 'okes.disway.id',
      },
      {
        protocol: 'https',
        hostname: 'resoku.sumsel.polri.go.id',
      },
      {
        protocol: 'https',
        hostname: 'analisnews.co.id',
      },
       {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'stasan.okukab.go.id',
      },
       {
        protocol: 'https',
        hostname: 'radarpalembang.bacakoran.co',
      },
      {
        protocol: 'https' ,
        hostname: 'scontent.fplm4-1.fna.fbcdn.net'
      }
    ],
  },
  experimental: {
    // Increase server action timeout
    serverActions: {
      bodySizeLimit: '4.5mb',
    },
  },
};

export default nextConfig;
