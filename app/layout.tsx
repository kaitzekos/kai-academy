import type { Metadata, Viewport } from "next"
import { Andika, Playpen_Sans } from "next/font/google"
import "./globals.css"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { Dock } from "@/components/layout/Dock"
import { SessionProvider } from "@/components/providers/SessionProvider"
import { COMFORT_BOOT } from "@/lib/comfort"
import { ChalkDefs } from "@/components/chalk/marks"
import { BRAND } from "@/lib/brand"

// Andika was designed by SIL for beginning readers: single-storey a and g, clear 1/l/I.
const andika = Andika({ variable: "--font-andika", subsets: ["latin", "latin-ext"], weight: ["400", "700"], display: "swap" })
// Playpen Sans reads like a teacher's lettering and keeps its numerals unmistakable
// (1, 4, 7 and 9 are easy to confuse in most handwriting faces). Headings and board text.
const playpen = Playpen_Sans({ variable: "--font-playpen", subsets: ["latin", "latin-ext"], weight: ["400", "700"], display: "swap" })

export const metadata: Metadata = {
  title: { default: `${BRAND.name}: free lessons in every subject`, template: `%s · ${BRAND.name}` },
  description: BRAND.description,
  authors: [{ name: BRAND.creator }],
  openGraph: { title: BRAND.name, description: BRAND.description, type: "website" },
}

// The footer lists subjects from the database, so every page is rendered on request
// instead of being frozen at build time with an out-of-date list.
export const dynamic = "force-dynamic"

export const viewport: Viewport = {
  themeColor: "#1f3d33",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The font variables go on <html> so the :root rules in globals.css can see them.
    <html lang="en" className={`${andika.variable} ${playpen.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: COMFORT_BOOT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="skip-link">Skip to main content</a>
        <ChalkDefs />
        <SessionProvider>
          <Header />
          <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
            {children}
          </main>
          <Footer />
          <Dock />
        </SessionProvider>
      </body>
    </html>
  )
}
