import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { AppHeader } from "@/components/qualitylens/app-header";
import { Footer } from "@/components/qualitylens/footer";
import { Providers } from "@/components/qualitylens/providers";
import { themeScript } from "@/components/qualitylens/theme-toggle";
import { TourOverlay } from "@/components/qualitylens/tour";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "QualityLens: AI Chart Review Prototype",
  description:
    "Interactive prototype of a provider-facing HEDIS quality app with AI-assisted chart review for KED and EED care gaps.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <Providers>
          {/* cacheComponents is on: client hooks that read the URL must sit inside Suspense. */}
          <Suspense fallback={<div className="h-14 border-b border-slate-200 dark:border-slate-800" />}>
            <AppHeader />
          </Suspense>
          <main className="flex flex-1 flex-col">
            <Suspense>{children}</Suspense>
          </main>
          <Footer />
          <Suspense>
            <TourOverlay />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
