"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shuffle, Sparkles } from "lucide-react";
import artistsData from "@/data/artists.json";
import moodsData from "@/data/moods.json";
import { usePlayerStore, type Video } from "@/store/usePlayerStore";

const artists = artistsData as Array<{ name: string; query: string }>;
const moods = moodsData as Array<{ label: string; query: string }>;

export default function HomePageClient() {
  const [selectedMood, setSelectedMood] = useState<{ label: string; query: string } | null>(() => {
    return moods[Math.floor(Math.random() * moods.length)];
  });
  const [mainVideos, setMainVideos] = useState<Video[]>([]);
  const [artistVideos, setArtistVideos] = useState<Video[]>([]);
  const [artistName, setArtistName] = useState<string>("");
  const [loadingMood, setLoadingMood] = useState(true);
  const [loadingArtist, setLoadingArtist] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { playQueue } = usePlayerStore();

  const fetchVideos = async (
    query: string,
    setter: (videos: Video[]) => void,
    finish: () => void,
  ) => {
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

    void fetchVideos(selectedMood.query, setMainVideos, () => {
      setLoadingMood(false);
    });
  }, [selectedMood]);

  const handleShuffle = () => {
    const randomMood = moods[Math.floor(Math.random() * moods.length)];
    setSelectedMood(randomMood);
    setLoadingMood(true);
    void fetchVideos(randomMood.query, setMainVideos, () => setLoadingMood(false));
  };

  const handleArtistSelect = async (artist: { name: string; query: string }) => {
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
    <div className="space-y-8 pb-10">
      <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-void-purple/20 via-void-surface to-void-blue/20 px-6 py-10 shadow-[0_20px_80px_rgba(109,40,217,0.22)] md:px-10 md:py-14">
        <motion.div
          className="absolute -left-24 top-10 h-52 w-52 rounded-full bg-violet-500/20 blur-3xl"
          animate={{ x: [0, 30, 0], y: [0, 25, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-0 top-0 h-64 w-64 rounded-full bg-sky-500/20 blur-3xl"
          animate={{ x: [0, -40, 0], y: [0, 35, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-void-muted">
            <Sparkles size={12} />
            Night mode mix
          </div>
          <h1 style={{ fontFamily: "var(--font-devanagari)" }} className="text-5xl text-void-text md:text-7xl">
            तन्हाई
          </h1>
          <p className="mt-4 max-w-xl text-base text-void-muted md:text-lg">
            दर्द की धीमी लय, रात की सुकून, और वही आवाज़ जो दिल को समझती है।
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-void-text transition hover:bg-white/10"
            >
              <Shuffle size={16} />
              Shuffle
            </button>
            <div className="rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-2 text-sm font-medium text-violet-200">
              {displayMood.label}
            </div>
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
          <h2 className="text-xl font-semibold text-void-text">Mood mix</h2>
          <span className="text-sm text-void-muted">{displayMood.label}</span>
        </div>

        {loadingMood ? (
          <div className="flex gap-4 overflow-x-auto pb-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="min-w-[220px] animate-pulse rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="h-32 rounded-xl bg-white/10" />
                <div className="mt-3 h-4 w-2/3 rounded bg-white/10" />
                <div className="mt-2 h-3 w-1/2 rounded bg-white/10" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-3">
            {mainVideos.map((video, index) => (
              <button
                key={`${video.id}-${index}`}
                type="button"
                onClick={() => playQueue(mainVideos, index)}
                className="group min-w-[220px] overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-left backdrop-blur-lg transition hover:border-violet-400/30 hover:bg-white/8"
              >
                <div className="relative">
                  <Image src={video.thumbnail} alt={video.title} width={320} height={180} className="h-32 w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f]/75 via-transparent to-transparent" />
                </div>
                <div className="space-y-1 p-3">
                  <p className="line-clamp-2 text-sm font-medium text-void-text">{video.title}</p>
                  <p className="text-xs text-void-muted">{video.channelTitle}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-void-text">Artists</h2>
          {artistName ? <span className="text-sm text-void-muted">{artistName}</span> : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {artists.map((artist) => (
            <button
              key={artist.name}
              type="button"
              onClick={() => void handleArtistSelect(artist)}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-void-text transition hover:border-violet-400/30 hover:bg-violet-500/10"
            >
              {artist.name}
            </button>
          ))}
        </div>

        {loadingArtist ? (
          <div className="flex gap-4 overflow-x-auto pb-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="min-w-[220px] animate-pulse rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="h-32 rounded-xl bg-white/10" />
                <div className="mt-3 h-4 w-2/3 rounded bg-white/10" />
                <div className="mt-2 h-3 w-1/2 rounded bg-white/10" />
              </div>
            ))}
          </div>
        ) : (
          artistVideos.length > 0 && (
            <div className="flex gap-4 overflow-x-auto pb-3">
              {artistVideos.map((video, index) => (
                <button
                  key={`${video.id}-${index}`}
                  type="button"
                  onClick={() => playQueue(artistVideos, index)}
                  className="group min-w-[220px] overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-left backdrop-blur-lg transition hover:border-violet-400/30 hover:bg-white/8"
                >
                  <div className="relative">
                    <Image src={video.thumbnail} alt={video.title} width={320} height={180} className="h-32 w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f]/75 via-transparent to-transparent" />
                  </div>
                  <div className="space-y-1 p-3">
                    <p className="line-clamp-2 text-sm font-medium text-void-text">{video.title}</p>
                    <p className="text-xs text-void-muted">{video.channelTitle}</p>
                  </div>
                </button>
              ))}
            </div>
          )
        )}
      </section>
    </div>
  );
}
