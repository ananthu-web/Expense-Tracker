/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root: import.meta.dirname },
  // Dev only: forward /api and /ping to the local Express backend
  async rewrites() {
    if (process.env.NODE_ENV !== 'development') return [];
    return [
      { source: '/api/:path*', destination: 'http://localhost:5000/api/:path*' },
      { source: '/ping', destination: 'http://localhost:5000/ping' },
    ];
  },
};
export default nextConfig;
