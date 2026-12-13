/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root: import.meta.dirname },
  // Dev only: forward /api and /ping to the local Express backend.
  // Override with DEV_API_URL (macOS AirPlay Receiver can occupy port 5000).
  async rewrites() {
    if (process.env.NODE_ENV !== 'development') return [];
    const target = process.env.DEV_API_URL || 'http://127.0.0.1:5000';
    return [
      { source: '/api/:path*', destination: `${target}/api/:path*` },
      { source: '/ping', destination: `${target}/ping` },
    ];
  },
};
export default nextConfig;
