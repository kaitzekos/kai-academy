import type { NextConfig } from "next"
import path from "path"

const nextConfig: NextConfig = {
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
  // Lesson files (slides, notes, transcript) are made on request in the site's own fonts,
  // and a slide with its own picture puts that picture in the PowerPoint.
  outputFileTracingIncludes: {
    "/api/lessons/[id]/[file]": ["./assets/fonts/*.ttf", "./assets/board/*", "./public/lessons/*/slides/*.{png,jpg,jpeg,webp}"],
  },
  serverExternalPackages: ["pptxgenjs"],
  async redirects() {
    // Old KaiMath addresses keep working.
    return [
      { source: "/resources", destination: "/library", permanent: true },
      { source: "/resources/training-modules", destination: "/library?type=TrainingModule", permanent: true },
      { source: "/resources/books", destination: "/library?type=Book", permanent: true },
      { source: "/resources/workbooks", destination: "/library?type=Workbook", permanent: true },
      { source: "/resources/lab-manuals", destination: "/library?type=LabManual", permanent: true },
      { source: "/resources/:path*", destination: "/library", permanent: true },
      { source: "/games", destination: "/learn", permanent: true },
      { source: "/games/:path*", destination: "/learn", permanent: true },
      { source: "/dashboard/games", destination: "/dashboard", permanent: true },
      { source: "/admin/games", destination: "/admin/lessons", permanent: true },
      { source: "/admin/content", destination: "/admin/library", permanent: true },
    ]
  },
}

export default nextConfig
