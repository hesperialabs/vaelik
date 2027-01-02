import type { NextConfig } from 'next';

const shared: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  reactStrictMode: true,
};

// Pages reads redirects and response headers from the static output directory.
const config: NextConfig = process.env.VAELIK_PAGES_PREVIEW === '1' ? {
  ...shared,
  output: 'export',
  images: { unoptimized: true },
} : {
  ...shared,
  async redirects() {
    return [{ source: '/', destination: '/es', permanent: false }];
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    }];
  },
};
export default config;
