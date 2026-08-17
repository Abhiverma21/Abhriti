import type { Metadata } from "next";
import HomePageClient from "@/components/HomePageClient";

export const metadata: Metadata = {
  title: "Tanhai | Mood-driven Hindi music",
  description: "Hear heartbreaking Hindi songs and late-night shayari from a dark, immersive music player.",
};

export default function Page() {
  return <HomePageClient />;
}
