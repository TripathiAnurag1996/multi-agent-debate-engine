import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Trigger environment variable validation on server startup
import("@/lib/env");

export const metadata: Metadata = {
  title: "Consensus | Multi-Agent LinkedIn Post Generator",
  description: "Billion-dollar AI platform where expert agents debate and refine your LinkedIn content.",
};

import { AmbientBackground } from "@/components/layout/AmbientBackground";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-base-snow text-text-primary selection:bg-base-silver/40`}
      >
        <AmbientBackground />
        <div className="relative z-10 flex min-h-screen flex-col">
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </div>
      </body>
    </html>
  );
}
