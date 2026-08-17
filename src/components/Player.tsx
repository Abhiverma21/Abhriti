"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play, SkipBack, SkipForward, Volume2 } from "lucide-react";
import { usePlayerStore } from "@/store/usePlayerStore";

type YouTubePlayerState = {
  ENDED: number;
  PLAYING: number;
  PAUSED: number;
};

type YouTubePlayer = {
  loadVideoById: (videoId: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (volume: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
};

type YouTubeAPI = {
  Player: new (element: HTMLElement, options: {
    height: string;
    width: string;
    playerVars: Record<string, number | string>;
    events: {
      onReady: (event: { target: YouTubePlayer & { setVolume: (volume: number) => void } }) => void;
      onStateChange: (event: { data: number }) => void;
    };
  }) => YouTubePlayer;
  PlayerState: YouTubePlayerState;
};

declare global {
  interface Window {
    YT?: YouTubeAPI;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function Player() {
  const playerRef = useRef<YouTubePlayer | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const {
    queue,
    currentIndex,
    isPlaying,
    isReady,
    togglePlay,
    prev,
    next,
    setReady,
  } = usePlayerStore();

  const [volume, setVolume] = useState(80);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const currentVideo = queue[currentIndex];

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const existingScript = document.getElementById("youtube-iframe-api");
    if (window.YT) {
      return;
    }

    if (!existingScript) {
      const script = document.createElement("script");
      script.id = "youtube-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(script);
    }

    window.onYouTubeIframeAPIReady = () => {
      if (!containerRef.current || playerRef.current) {
        return;
      }

      playerRef.current = new window.YT.Player(containerRef.current, {
        height: "0",
        width: "0",
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: (event) => {
            event.target.setVolume(volume);
            setReady(true);
          },
          onStateChange: (event) => {
            if (event.data === window.YT?.PlayerState.ENDED) {
              next();
            }
            if (event.data === window.YT?.PlayerState.PLAYING) {
              usePlayerStore.setState({ isPlaying: true });
            }
            if (
              event.data === window.YT?.PlayerState.PAUSED ||
              event.data === window.YT?.PlayerState.ENDED
            ) {
              usePlayerStore.setState({ isPlaying: false });
            }
          },
        },
      });
    };
  }, [next, setReady, volume]);

  useEffect(() => {
    if (!window.YT || !playerRef.current || !currentVideo) {
      return;
    }

    playerRef.current.loadVideoById(currentVideo.id);
    setReady(false);
    setCurrentTime(0);
    setDuration(0);
  }, [currentVideo, setReady]);

  useEffect(() => {
    if (!playerRef.current || !isReady) {
      return;
    }

    if (isPlaying) {
      playerRef.current.playVideo();
      return;
    }

    playerRef.current.pauseVideo();
  }, [isPlaying, isReady]);

  useEffect(() => {
    if (!playerRef.current || !isReady || !isPlaying) {
      return;
    }

    const timer = window.setInterval(() => {
      if (!playerRef.current) {
        return;
      }

      const now = Number(playerRef.current.getCurrentTime?.() ?? 0);
      const total = Number(playerRef.current.getDuration?.() ?? 0);
      setCurrentTime(now);
      setDuration(total);
    }, 500);

    return () => window.clearInterval(timer);
  }, [isReady, isPlaying]);

  useEffect(() => {
    if (!playerRef.current || !isReady) {
      return;
    }

    playerRef.current.setVolume(volume);
  }, [isReady, volume]);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!currentVideo) {
    return null;
  }

  return (
    <>
      <div
        ref={containerRef}
        className="pointer-events-none h-0 w-0 overflow-hidden opacity-0"
      />

      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="fixed inset-x-0 bottom-0 z-50 px-3 pb-3 sm:px-5"
      >
        <div className="mx-auto flex max-w-6xl items-center gap-3 rounded-[28px] border border-white/10 bg-[#111117]/80 p-3 shadow-[0_20px_50px_rgba(109,40,217,0.38)] backdrop-blur-xl">
          <Image
            src={currentVideo.thumbnail}
            alt={currentVideo.title}
            width={56}
            height={56}
            className="h-14 w-14 rounded-xl object-cover ring-1 ring-white/10"
          />

          <div className="hidden min-w-0 flex-1 sm:block">
            <p className="truncate text-sm font-semibold text-void-text">
              {currentVideo.title}
            </p>
            <p className="truncate text-xs text-void-muted">
              {currentVideo.channelTitle}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label="Previous track"
              onClick={prev}
              className="rounded-full border border-white/10 bg-white/5 p-2 text-void-text transition hover:bg-white/10"
            >
              <SkipBack size={16} />
            </button>

            <button
              type="button"
              aria-label={isPlaying ? "Pause" : "Play"}
              onClick={togglePlay}
              className="rounded-full bg-gradient-to-r from-void-purple to-void-blue p-3 text-white shadow-lg shadow-violet-500/30"
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
            </button>

            <button
              type="button"
              aria-label="Next track"
              onClick={next}
              className="rounded-full border border-white/10 bg-white/5 p-2 text-void-text transition hover:bg-white/10"
            >
              <SkipForward size={16} />
            </button>
          </div>

          <div className="hidden min-w-[160px] flex-1 md:block">
            <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-void-muted">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-400 via-indigo-400 to-sky-400 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2 sm:min-w-[140px]">
            <Volume2 className="hidden h-4 w-4 text-void-muted sm:block" />
            <input
              aria-label="Volume"
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              className="w-20 accent-violet-400"
            />
          </div>
        </div>
      </motion.div>
    </>
  );
}

function formatTime(value: number) {
  if (!Number.isFinite(value) || value <= 0) {
    return "0:00";
  }

  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${seconds}`;
}
