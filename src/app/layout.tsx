import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { StarField } from "@/components/StarField";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Solar Sync — Real-Time Space Weather Intelligence",
  description:
    "Monitor solar flares, track Aditya L1 & Helios satellites, and access real-time space weather data powered by ISRO.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-space-dark">
        {/* Fixed starfield — sits behind everything, never scrolls away */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <StarField />
        </div>
        {children}
      </body>
    </html>
  );
}