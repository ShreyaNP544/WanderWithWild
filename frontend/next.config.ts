import type { NextConfig } from 'next';

// On Vercel without a backend the site runs as a preview: see lib/preview.ts.
const apiUrl = process.env.API_URL ?? (process.env.VERCEL ? undefined : 'http://127.0.0.1:4000');

const config: NextConfig = {
  // The browser calls /api on this origin, so the session cookie stays first-party.
  rewrites: async () => (apiUrl ? [{ source: '/api/:path*', destination: `${apiUrl}/api/:path*` }] : []),
};

export default config;
