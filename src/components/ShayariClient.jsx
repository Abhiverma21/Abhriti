"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Play } from "lucide-react";
import { usePlayerStore } from "@/store/usePlayerStore";
import { SearchBar } from "@/components/SearchBar";
import poetsData from "@/data/poets.json";
import shayarisData from "@/data/shayaris.json";

const poets = poetsData;
const shayaris = shayarisData;

function PoetAvatar({ poet }) {
  const initial = poet.name.charAt(0);
  const colors = [
    "from-violet-600 to-indigo-600",
    "from-sky-600 to-violet-600",
    "from-indigo-600 to-sky-600",
    "from-purple-600 to-pink-600",
    "from-pink-600 to-red-600",
    "from-amber-600 to-orange-600",
  ];
  const colorIdx = poets.indexOf(poet) % colors.length;

  return (
    <div className={`flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${colors[colorIdx]} text-2xl font-bold text-white shadow-lg`}>
      {initial}
    </div>
  );
}

export default function ShayariClient() {
  const [selectedPoetId, setSelectedPoetId] = useState(poets[0]?.id || null);
  const [mushairaVideos, setMushairaVideos] = useState([]);
  const [loadingMushaira, setLoadingMushaira] = useState(false);
  const [error, setError] = useState(null);
  const { playQueue } = usePlayerStore();

  const selectedPoet = poets.find((p) => p.id === selectedPoetId);
  const filteredShayaris = shayaris.filter((s) => s.poetId === selectedPoetId);

  useEffect(() => {
    if (!selectedPoet) return;

    setLoadingMushaira(true);
    const fetchMushaira = async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(selectedPoet.query)}&count=8`);
        const data = await response.json();
        if (!response.ok || !Array.isArray(data)) {
          throw new Error(data?.error || "Unable to fetch shayari videos.");
        }
        setMushairaVideos(data);
        setError(null);
      } catch (fetchError) {
        const message = fetchError instanceof Error ? fetchError.message : "Unable to fetch videos.";
        setError(message);
        setMushairaVideos([]);
      } finally {
        setLoadingMushaira(false);
      }
    };

    fetchMushaira();
  }, [selectedPoet]);

  return (
    <div className="space-y-8 pb-10">
      <SearchBar />

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-void-text">शायर (Poets)</h2>
          {selectedPoet ? <span className="text-sm text-void-muted">{selectedPoet.name}</span> : null}
        </div>

        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
          {poets.map((poet) => (
            <motion.button
              key={poet.id}
              type="button"
              onClick={() => setSelectedPoetId(poet.id)}
              className={`group snap-start min-w-[220px] flex flex-col items-center gap-3 rounded-2xl border px-4 py-5 text-left transition-all duration-300 ${
                selectedPoetId === poet.id
                  ? "border-accent-start/40 bg-gradient-accent bg-opacity-10 shadow-[0_0_20px_rgba(236,72,153,0.2)]"
                  : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8"
              }`}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <PoetAvatar poet={poet} />
              <div className="text-center">
                <p className="text-sm font-semibold text-void-text">{poet.name}</p>
                <p className="mt-1 text-xs text-void-muted">{poet.bio}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-100">
          {error}
        </div>
      )}

      {selectedPoet && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎙️</span>
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-void-text">Suno Mushaira — {selectedPoet.name}</h2>
          </div>

          {loadingMushaira ? (
            <div className="flex gap-4 overflow-x-auto pb-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="media-card min-w-[220px] animate-pulse p-3">
                  <div className="h-32 rounded-[18px] bg-white/10" />
                  <div className="mt-3 h-4 w-2/3 rounded bg-white/10" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-white/10" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
              {mushairaVideos.map((video, index) => (
                <motion.button
                  key={`${video.id}-${index}`}
                  type="button"
                  onClick={() => playQueue(mushairaVideos, index)}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="media-card group snap-start min-w-[220px] overflow-hidden rounded-2xl bg-void-surface/40 border border-white/10 text-left transition-all duration-300 hover:border-white/20 hover:shadow-[0_20px_40px_rgba(236,72,153,0.15)]"
                >
                  <div className="relative overflow-hidden">
                    <Image 
                      src={video.thumbnail} 
                      alt={video.title} 
                      width={320} 
                      height={180} 
                      className="h-32 w-full object-cover transition-transform duration-300 group-hover:scale-110" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f]/80 via-transparent to-transparent" />
                    {/* Play button overlay */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-accent shadow-glow-accent">
                        <Play size={20} fill="white" className="text-white ml-1" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1.5 p-3.5">
                    <p className="line-clamp-2 text-sm font-semibold tracking-[-0.01em] text-void-text">{video.title}</p>
                    <p className="text-xs text-void-muted">{video.channelTitle}</p>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </section>
      )}

      {selectedPoet && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-void-text">{selectedPoet.name} की Shayaris</h2>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedPoetId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >
              {filteredShayaris.map((shayari, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group rounded-2xl border border-white/10 bg-void-surface/40 p-5 shadow-[0_8px_24px_rgba(0,0,0,0.3)] backdrop-blur-sm transition-all duration-300 hover:border-white/20 hover:shadow-[0_16px_40px_rgba(236,72,153,0.15)]"
                >
                  <p className="leading-relaxed text-void-text text-lg">{shayari.text}</p>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </section>
      )}
    </div>
  );
}
