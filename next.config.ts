import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const config: NextConfig = {
  reactStrictMode: true,
  // Landing 3 is now the main page at `/`. The old URL (also encoded in the counter QR) keeps working.
  async redirects() {
    return [{ source: '/landing3', destination: '/', permanent: false }];
  },
};

export default createNextIntlPlugin('./i18n/request.ts')(config);
