import type { NextConfig } from "next"
import path from "path"

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    domains: [],
  },
  webpack: (config, { isServer }) => {
    // Fix Prisma client resolution
    if (!isServer) {
      config.resolve.alias = {
        ...config.resolve.alias,
        ".prisma/client": path.resolve(__dirname, "node_modules/.prisma/client"),
      }
    }
    return config
  },
  turbopack: {}, // Silence Turbopack warning when using webpack config
}

export default nextConfig
