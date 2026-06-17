import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Paralegals.ai — Legal Research for Solo & Small Firms",
  description: "AI-powered legal research with verified citations for solo practitioners and small law firms.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${geistSans.variable} ${geistMono.variable} dark h-full`}
      >
        <body className="min-h-full bg-background text-foreground antialiased">{children}</body>
      </html>
    </ClerkProvider>
  );
}
