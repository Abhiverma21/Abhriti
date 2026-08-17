import type { Metadata } from "next";
import ShayariClient from "@/components/ShayariClient";

export const metadata: Metadata = {
  title: "Tanhai | Shayari",
  description: "Read late-night Hindi shayari and press play to hear matching voice recitations from YouTube.",
};

export default function Page() {
  return <ShayariClient />;
}
