import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: fileURLToPath(new URL('../..', import.meta.url)),
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  outputFileTracingIncludes: {
    '/opengraph-image': ['./app/fonts/HankenGrotesk-700.woff'],
    '/itens/[id]/opengraph-image': ['./app/fonts/HankenGrotesk-700.woff'],
  },
};

export default nextConfig;
