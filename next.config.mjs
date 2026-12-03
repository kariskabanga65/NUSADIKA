/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['pg'],
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
