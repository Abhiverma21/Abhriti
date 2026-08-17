"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { usePlayerStore } from "@/store/usePlayerStore";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const { playQueue } = usePlayerStore();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      if (Array.isArray(data)) {
        setResults(data);
        setShowResults(true);
      }
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayVideo = (index) => {
    playQueue(results, index);
    setShowResults(false);
    setQuery("");
  };

  return (
    <div className="relative">
      <form onSubmit={handleSearch} className="mb-7 flex gap-2 sm:gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-void-muted" />
          <input
            type="text"
            placeholder="Search songs, artists, moods…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-full border border-white/10 bg-white/5 py-3.5 pl-11 pr-11 text-sm text-void-text placeholder:text-void-muted/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition focus:border-accent-start/40 focus:bg-white/7 focus:outline-none focus:ring-2 focus:ring-accent-start/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setShowResults(false);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-void-muted hover:bg-white/5 hover:text-void-text"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="min-h-[46px] min-w-[92px] rounded-full bg-gradient-accent px-4 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(236,72,153,0.38),inset_0_1px_0_rgba(255,255,255,0.18)] transition hover:-translate-y-0.5 hover:shadow-glow-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "..." : "Search"}
        </button>
      </form>

      {showResults && results.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="absolute inset-x-0 top-20 z-40 max-h-[420px] overflow-y-auto rounded-[24px] border border-white/10 bg-[#12131a]/95 p-2 shadow-[0_30px_80px_rgba(10,10,16,0.7)] backdrop-blur-xl"
        >
          <div className="space-y-2">
            <p className="px-3 pt-2 text-[10px] font-medium uppercase tracking-[0.2em] text-void-muted">
              {results.length} results
            </p>
            {results.map((video, index) => (
              <motion.button
                key={`${video.id}-${index}`}
                type="button"
                onClick={() => handlePlayVideo(index)}
                whileHover={{ x: 4 }}
                className="w-full rounded-xl border border-white/8 bg-white/5 p-3 text-left transition-all hover:border-white/20 hover:bg-white/8 hover:shadow-[0_0_20px_rgba(236,72,153,0.1)]"
              >
                <p className="line-clamp-1 text-sm font-semibold text-void-text">{video.title}</p>
                <p className="line-clamp-1 text-xs text-void-muted">{video.channelTitle}</p>
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {showResults && results.length === 0 && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-x-0 top-20 z-40 rounded-[20px] border border-amber-500/20 bg-amber-500/10 p-4 text-center text-sm text-amber-100"
        >
          No results found
        </motion.div>
      )}
    </div>
  );
}
