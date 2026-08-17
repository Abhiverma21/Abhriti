import type { Metadata } from "next";
import { Poppins, Noto_Sans_Devanagari } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { AppFrame } from "@/components/AppFrame";
import { Player } from "@/components/Player";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Tanhai",
  description: "A dark Hindi music and shayari experience with a live YouTube mood player.",
  openGraph: {
    title: "Tanhai",
    description: "Sad Hindi songs and shayari for late-night listening.",
    type: "website",
    siteName: "Tanhai",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${poppins.variable} ${notoDevanagari.variable}`}>
      <body className="min-h-screen bg-void-bg text-void-text antialiased">
        <AppFrame>{children}</AppFrame>
        <Player />
        <Analytics />
      </body>
    </html>
  );
}
