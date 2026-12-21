import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: fileURLToPath(new URL('../..', import.meta.url)),
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  outputFileTracingIncludes: {
    '/opengraph-image': ['./app/fonts/Alfabet-Bold.otf'],
    '/itens/[id]/opengraph-image': ['./app/fonts/Alfabet-Bold.otf'],
  },
};

export default nextConfig;
