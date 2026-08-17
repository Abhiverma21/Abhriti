"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shuffle, Sparkles, Play } from "lucide-react";
import artistsData from "@/data/artists.json";
import moodsData from "@/data/moods.json";
import { usePlayerStore } from "@/store/usePlayerStore";
import { SearchBar } from "@/components/SearchBar";

const artists = artistsData;
const moods = moodsData;

export default function HomePageClient() {
  const [selectedMood, setSelectedMood] = useState(moods[0]);
  const [mainVideos, setMainVideos] = useState([]);
  const [artistVideos, setArtistVideos] = useState([]);
  const [artistName, setArtistName] = useState("");
  const [loadingMood, setLoadingMood] = useState(true);
  const [loadingArtist, setLoadingArtist] = useState(false);
  const [error, setError] = useState(null);
  const { playQueue } = usePlayerStore();

  const fetchVideos = async (query, setter, finish) => {
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(data?.error ?? "Unable to fetch videos.");
      }
      setter(data);
      setError(null);
    } catch (fetchError) {
      const message = fetchError instanceof Error ? fetchError.message : "Unable to fetch songs.";
      setError(message);
      setter([]);
    } finally {
      finish();
    }
  };

  useEffect(() => {
    if (!selectedMood) {
      return;
    }

    const timer = window.setTimeout(() => {
      setLoadingMood(true);
      fetchVideos(selectedMood.query, setMainVideos, () => {
        setLoadingMood(false);
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [selectedMood]);

  const handleShuffle = () => {
    const randomMood = moods[Math.floor(Math.random() * moods.length)];
    setSelectedMood(randomMood);
    setLoadingMood(true);
    fetchVideos(randomMood.query, setMainVideos, () => setLoadingMood(false));
  };

  const handleArtistSelect = async (artist) => {
    setLoadingArtist(true);
    setArtistName(artist.name);
    setArtistVideos([]);

    const response = await fetch(`/api/search?q=${encodeURIComponent(artist.query)}`);
    const data = await response.json();

    if (!response.ok || !Array.isArray(data)) {
      setError(data?.error ?? "Unable to load this artist.");
      setArtistVideos([]);
      setLoadingArtist(false);
      return;
    }

    setArtistVideos(data);
    setError(null);
    setLoadingArtist(false);
  };

  const displayMood = selectedMood ?? moods[0];

  return (
    <div className="space-y-6 sm:space-y-8 pb-10">
      <SearchBar />

      <section className="content-panel relative overflow-hidden px-4 py-6 sm:px-6 sm:py-8 md:px-8 md:py-10">
        <motion.div
          className="absolute -left-20 top-10 h-52 w-52 rounded-full bg-violet-500/20 blur-3xl"
          animate={{ x: [0, 28, 0], y: [0, 22, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-0 top-0 h-64 w-64 rounded-full bg-sky-500/20 blur-3xl"
          animate={{ x: [0, -36, 0], y: [0, 28, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-500/10 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-violet-200 shadow-[0_0_20px_rgba(167,139,250,0.12)]">
            <Sparkles size={12} />
            Night mode mix
          </div>

          <h1 style={{ fontFamily: "var(--font-devanagari)" }} className="text-4xl sm:text-5xl leading-none tracking-[-0.04em] text-void-text md:text-7xl">
            तन्हाई
          </h1>

          <p className="mt-4 max-w-xl text-sm sm:text-base leading-6 sm:leading-7 text-void-muted md:text-lg">
            दर्द की धीमी लय, रात की सुकून, और वही आवाज़ जो दिल को समझती है।
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2 sm:gap-3">
            <motion.button
              type="button"
              onClick={handleShuffle}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-void-text shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition hover:-translate-y-0.5 hover:bg-white/10 hover:border-white/20"
            >
              <Shuffle size={18} />
              Shuffle
            </motion.button>
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="rounded-full border border-accent-start/30 bg-gradient-accent bg-opacity-5 px-4 py-2 text-sm font-semibold text-accent-start shadow-[0_0_20px_rgba(236,72,153,0.15)]"
            >
              {displayMood.label}
            </motion.div>
          </div>
        </div>
      </section>

      {error ? (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-100">
          {error}
        </div>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-void-text">Mood mix</h2>
          <span className="text-sm text-void-muted">{displayMood.label}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {moods.map((mood) => (
            <motion.button
              key={mood.label}
              type="button"
              onClick={() => setSelectedMood(mood)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`rounded-full border px-4 py-2.5 text-xs font-semibold uppercase tracking-widest transition-all duration-300 ${
                selectedMood?.label === mood.label
                  ? "border-accent-start/40 bg-gradient-accent bg-opacity-10 text-accent-start shadow-[0_0_20px_rgba(236,72,153,0.2)]"
                  : "border-white/10 bg-white/5 text-void-muted hover:border-white/20 hover:bg-white/8 hover:text-void-text"
              }`}
            >
              {mood.label}
            </motion.button>
          ))}
        </div>

        {loadingMood ? (
          <div className="flex snap-x snap-mandatory gap-2 sm:gap-4 overflow-x-auto pb-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="media-card snap-start min-w-[160px] sm:min-w-[220px] animate-pulse p-3">
                <div className="h-32 rounded-[18px] bg-white/10" />
                <div className="mt-3 h-4 w-2/3 rounded bg-white/10" />
                <div className="mt-2 h-3 w-1/2 rounded bg-white/10" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex snap-x snap-mandatory gap-2 sm:gap-4 overflow-x-auto pb-3">
            {mainVideos.map((video, index) => (
              <motion.button
                key={`${video.id}-${index}`}
                type="button"
                onClick={() => playQueue(mainVideos, index)}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="media-card group snap-start min-w-[160px] sm:min-w-[220px] overflow-hidden rounded-2xl bg-void-surface/40 border border-white/10 text-left transition-all duration-300 hover:border-white/20 hover:shadow-[0_20px_40px_rgba(236,72,153,0.15)]"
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

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-void-text">Artists</h2>
          {artistName ? <span className="text-sm text-void-muted">{artistName}</span> : null}
        </div>

        <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2">
          {artists.map((artist) => (
            <motion.button
              key={artist.name}
              type="button"
              onClick={() => handleArtistSelect(artist)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`snap-start min-h-[44px] min-w-fit rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                artistName === artist.name
                  ? "border-accent-start/40 bg-gradient-accent bg-opacity-10 text-accent-start shadow-[0_0_20px_rgba(236,72,153,0.2)]"
                  : "border-white/10 bg-white/5 text-void-text hover:border-white/20 hover:bg-white/8"
              }`}
            >
              {artist.name}
            </motion.button>
          ))}
        </div>

        {loadingArtist ? (
          <div className="flex snap-x snap-mandatory gap-2 sm:gap-4 overflow-x-auto pb-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="media-card snap-start min-w-[160px] sm:min-w-[220px] animate-pulse p-3">
                <div className="h-32 rounded-[18px] bg-white/10" />
                <div className="mt-3 h-4 w-2/3 rounded bg-white/10" />
                <div className="mt-2 h-3 w-1/2 rounded bg-white/10" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex snap-x snap-mandatory gap-2 sm:gap-4 overflow-x-auto pb-3">
            {artistVideos.map((video, index) => (
              <motion.button
                key={`${video.id}-${index}`}
                type="button"
                onClick={() => playQueue(artistVideos, index)}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="media-card group snap-start min-w-[160px] sm:min-w-[220px] overflow-hidden rounded-2xl bg-void-surface/40 border border-white/10 text-left transition-all duration-300 hover:border-white/20 hover:shadow-[0_20px_40px_rgba(236,72,153,0.15)]\"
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
    </div>
  );
}
