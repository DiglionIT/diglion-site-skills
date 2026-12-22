import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const CABECALHOS_DE_SEGURANCA = [
  {
    key: 'Content-Security-Policy',
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
];

const nextConfig: NextConfig = {
  headers: async () => [{ source: '/:path*', headers: CABECALHOS_DE_SEGURANCA }],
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
