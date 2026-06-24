/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Permet d'importer les modules Node dans les API routes
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client', 'bcryptjs'],
  },
}

module.exports = nextConfig
