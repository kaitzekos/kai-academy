import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SessionProvider } from "@/components/providers/SessionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KaiMath - Math Games & Educational Resources",
  description: "Educational platform for math games tailored to grade levels and resources for instructors including Training Modules, Books, Workbooks, and Laboratory Manuals. Created by Gerald Jay 'Kai' Singue Hatad, Math Coach/Teacher.",
  keywords: ["math games", "educational resources", "training modules", "math learning", "workbooks", "laboratory manuals", "KaiMath"],
  authors: [{ name: "Gerald Jay 'Kai' Singue Hatad" }],
  openGraph: {
    title: "KaiMath - Math Games & Educational Resources",
    description: "Educational platform for math games and resources created by Gerald Jay 'Kai' Singue Hatad, Math Coach/Teacher",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen`}
      >
        <SessionProvider>
          <Header />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </SessionProvider>
      </body>
    </html>
  );
}
