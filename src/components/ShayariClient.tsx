"use client";

import { motion } from "framer-motion";
import shayaris from "@/data/shayaris.json";
import { usePlayerStore } from "@/store/usePlayerStore";

const shayariList = shayaris as Array<{ id: number; text: string; mood: string; query: string }>;

export default function ShayariClient() {
  const { playQueue } = usePlayerStore();

  const handleListen = async (query: string) => {
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&count=1`);
      const data = await response.json();
      const video = Array.isArray(data) ? data[0] : null;
      if (video) {
        playQueue([video], 0);
      }
    } catch {
      // no-op for missing API key
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="mb-8 space-y-2">
        <p className="text-sm uppercase tracking-[0.2em] text-void-muted">Baat khamoshi ki</p>
        <h1 style={{ fontFamily: "var(--font-devanagari)" }} className="text-4xl text-void-text md:text-5xl">
          शायरी
        </h1>
      </div>

      <div className="space-y-5">
        {shayariList.map((item, index) => (
          <motion.article
            key={item.id}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.35, delay: index * 0.04 }}
            className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-[0_15px_45px_rgba(15,23,42,0.2)] backdrop-blur-lg md:p-7"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-violet-200">
                {item.mood}
              </span>
              <button
                type="button"
                onClick={() => void handleListen(item.query)}
                className="rounded-full bg-gradient-to-r from-void-purple to-void-blue px-3 py-2 text-sm font-medium text-white shadow-lg shadow-violet-500/20"
              >
                🎵 सुनो
              </button>
            </div>

            <p
              style={{ fontFamily: "var(--font-devanagari)" }}
              className="whitespace-pre-line text-2xl leading-relaxed text-void-text md:text-3xl"
            >
              {item.text}
            </p>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
