"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  ChevronUp,
} from "lucide-react";
import { usePlayerStore } from "@/store/usePlayerStore";
import { NowPlayingExpanded } from "@/components/NowPlayingExpanded";
import { QueuePanel } from "@/components/QueuePanel";

export function Player() {
  const playerRef = useRef(null);
  const containerRef = useRef(null);

  const {
    queue,
    currentIndex,
    isPlaying,
    isReady,
    duration: storeDuration,
    currentTime: storeCurrentTime,
    prev,
    next,
    setReady,
    setDuration,
    setCurrentTime,
  } = usePlayerStore();

  const [volume, setVolume] = useState(80);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [isExpandedOpen, setIsExpandedOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);

  const currentVideo = queue[currentIndex];

  // =========================================================
  // LOAD YOUTUBE IFRAME API
  // =========================================================
  useEffect(() => {
    if (typeof window === "undefined") return;

    const initializePlayer = () => {
      if (
        !containerRef.current ||
        playerRef.current ||
        !window.YT
      ) {
        return;
      }

      try {
        playerRef.current = new window.YT.Player(
          containerRef.current,
          {
            height: "1",
            width: "1",

            playerVars: {
              autoplay: 0,
              controls: 0,
              disablekb: 1,
              playsinline: 1,
              rel: 0,
              modestbranding: 1,
            },

            events: {
              // PLAYER READY
              onReady: (event) => {
                event.target.setVolume(volume);

                setReady(true);
              },

              // PLAYER STATE CHANGE
              onStateChange: (event) => {
                const YTState = window.YT?.PlayerState;

                // BUFFERING
                if (
                  event.data === YTState?.BUFFERING
                ) {
                  setIsBuffering(true);
                  return;
                }

                setIsBuffering(false);

                // PLAYING
                if (
                  event.data === YTState?.PLAYING
                ) {
                  const duration =
                    event.target.getDuration();

                  if (
                    typeof duration === "number" &&
                    duration > 0
                  ) {
                    setDuration(duration);
                  }

                  usePlayerStore.setState({
                    isPlaying: true,
                  });
                }

                // PAUSED
                if (
                  event.data === YTState?.PAUSED
                ) {
                  usePlayerStore.setState({
                    isPlaying: false,
                  });
                }

                // ENDED
                if (
                  event.data === YTState?.ENDED
                ) {
                  setCurrentTime(0);

                  usePlayerStore.setState({
                    isPlaying: false,
                  });

                  next();
                }
              },

              // PLAYER ERROR
              onError: (event) => {
              },
            },
          }
        );
      } catch (error) {
      }
    };

    // API ready callback
    window.onYouTubeIframeAPIReady =
      initializePlayer;

    // If already loaded
    if (window.YT) {
      initializePlayer();
      return;
    }

    // Load API script
    const existingScript =
      document.getElementById(
        "youtube-iframe-api"
      );

    if (!existingScript) {
      const script =
        document.createElement("script");

      script.id = "youtube-iframe-api";
      script.src =
        "https://www.youtube.com/iframe_api";

      script.async = true;

      document.body.appendChild(script);
    }
  }, []);

  // =========================================================
  // LOAD CURRENT VIDEO
  // =========================================================
  useEffect(() => {
    if (
      !playerRef.current ||
      !currentVideo
    ) {
      return;
    }

    console.log(
      "[ABHRITI] Loading video:",
      currentVideo.title
    );

    setCurrentTime(0);
    setDuration(0);
    setIsBuffering(false);

    try {
      playerRef.current.loadVideoById(
        currentVideo.id
      );
    } catch (error) {
    }
  }, [
    currentVideo,
    setCurrentTime,
    setDuration,
  ]);

  // =========================================================
  // UPDATE TIMER
  // =========================================================
  useEffect(() => {
    if (!isReady || !playerRef.current) {
      return;
    }

    const timer = window.setInterval(() => {
      if (
        !playerRef.current ||
        isSeeking
      ) {
        return;
      }

      try {
        const currentTime =
          playerRef.current.getCurrentTime();

        const duration =
          playerRef.current.getDuration();

        if (
          typeof currentTime === "number" &&
          Number.isFinite(currentTime)
        ) {
          setCurrentTime(currentTime);
        }

        if (
          typeof duration === "number" &&
          Number.isFinite(duration) &&
          duration > 0
        ) {
          setDuration(duration);
        }
      } catch (error) {
        // Ignore temporary YouTube API errors
      }
    }, 250);

    return () => {
      window.clearInterval(timer);
    };
  }, [
    isReady,
    isSeeking,
    setCurrentTime,
    setDuration,
  ]);

  // =========================================================
  // VOLUME
  // =========================================================
  useEffect(() => {
    if (
      !playerRef.current ||
      !isReady
    ) {
      return;
    }

    try {
      playerRef.current.setVolume(volume);
    } catch (error) {
      console.error(
        "[ABHRITI] Volume error:",
        error
      );
    }
  }, [volume, isReady]);

  // =========================================================
  // PLAY / PAUSE
  // =========================================================
  const handlePlayPause = () => {
    if (
      !playerRef.current ||
      !window.YT
    ) {
      return;
    }

    try {
      const state =
        playerRef.current.getPlayerState();

      if (
        state ===
        window.YT.PlayerState.PLAYING
      ) {
        playerRef.current.pauseVideo();
      } else {
        playerRef.current.playVideo();
      }
    } catch (error) {

    }
  };

  // =========================================================
  // SEEK
  // =========================================================
  const handleSeek = (event) => {
    const newTime =
      Number(event.target.value);

    setCurrentTime(newTime);

    if (!playerRef.current) return;

    try {
      playerRef.current.seekTo(
        newTime,
        true
      );
    } catch (error) {
    }
  };

  // =========================================================
  // VOLUME CHANGE
  // =========================================================
  const handleVolumeChange = (event) => {
    const newVolume =
      Number(event.target.value);

    setVolume(newVolume);

    // Directly update YouTube volume
    if (playerRef.current) {
      try {
        playerRef.current.setVolume(
          newVolume
        );
      } catch (error) {
      }
    }
  };

  // =========================================================
  // NO VIDEO
  // =========================================================
  if (!currentVideo) {
    return (
      <div
        ref={containerRef}
        style={{
          position: "absolute",
          left: "-9999px",
          width: "1px",
          height: "1px",
        }}
        className="pointer-events-none"
      />
    );
  }

  // =========================================================
  // PROGRESS %
  // =========================================================
  const progress =
    storeDuration > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (storeCurrentTime /
              storeDuration) *
              100
          )
        )
      : 0;

  return (
    <>
      <div
        ref={containerRef}
        style={{
          position: "absolute",
          left: "-9999px",
          width: "1px",
          height: "1px",
        }}
        className="pointer-events-none"
      />

      <NowPlayingExpanded isOpen={isExpandedOpen} onClose={() => setIsExpandedOpen(false)} />
      <QueuePanel isOpen={isQueueOpen} onClose={() => setIsQueueOpen(false)} />

      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="fixed inset-x-0 bottom-16 z-40 px-3 pb-3 sm:px-5 md:bottom-0 md:pb-6 md:left-60"
      >
        <div 
          className="relative mx-auto w-full max-w-[1200px] overflow-hidden rounded-[30px] border border-white/10 bg-[#111318]/85 px-3 py-3 shadow-[0_30px_80px_rgba(10,10,15,0.7),inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-2xl transition hover:shadow-[0_30px_80px_rgba(236,72,153,0.2),inset_0_1px_0_rgba(255,255,255,0.05)] before:absolute before:inset-x-10 before:top-0 before:h-20 before:bg-gradient-to-r before:from-violet-500/20 before:via-indigo-400/10 before:to-blue-500/15 before:blur-3xl before:content-['']"
        >
          <div className="relative flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex min-w-0 items-center gap-3 md:flex-[1.25]">
              <motion.div
                animate={isPlaying ? { scale: [1, 1.03, 1] } : { scale: 1 }}
                transition={{ duration: 2.4, ease: "easeInOut", repeat: isPlaying ? Infinity : 0 }}
                className="relative"
              >
                <div className="absolute inset-0 -z-10 rounded-[18px] bg-gradient-to-br from-violet-500/30 via-indigo-400/20 to-blue-500/25 blur-lg" />
                <Image
                  src={currentVideo.thumbnail}
                  alt={currentVideo.title}
                  width={60}
                  height={60}
                  className="h-14 w-14 rounded-[16px] border border-white/10 object-cover shadow-[0_12px_28px_rgba(40,40,60,0.35)]"
                />
              </motion.div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold tracking-[-0.01em] text-void-text">{currentVideo.title}</p>
                <p className="mt-0.5 truncate text-[12px] text-void-muted md:block">{currentVideo.channelTitle}</p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 md:gap-3">
              <button
                type="button"
                aria-label="Previous track"
                onClick={prev}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-void-text transition hover:-translate-y-0.5 hover:bg-white/10 hover:text-white active:scale-95"
              >
                <SkipBack size={16} strokeWidth={2.2} />
              </button>

              <motion.button
                type="button"
                aria-label={isPlaying ? "Pause" : "Play"}
                onClick={handlePlayPause}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-violet-500 via-violet-500 to-blue-500 text-white shadow-[0_0_24px_rgba(139,92,246,0.45)] md:h-[52px] md:w-[52px]"
                animate={
                  isPlaying
                    ? { boxShadow: ["0 0 20px rgba(139,92,246,0.42)", "0 0 26px rgba(96,165,250,0.46)", "0 0 20px rgba(139,92,246,0.42)"] }
                    : { boxShadow: "0 0 20px rgba(139,92,246,0.42)" }
                }
                transition={{ duration: 2.4, ease: "easeInOut", repeat: isPlaying ? Infinity : 0 }}
              >
                <span className="absolute inset-1 rounded-full border border-white/20" />
                {isPlaying ? <Pause size={18} strokeWidth={2.5} /> : <Play size={18} strokeWidth={2.5} className="ml-0.5" />}
              </motion.button>

              <button
                type="button"
                aria-label="Next track"
                onClick={next}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-void-text transition hover:-translate-y-0.5 hover:bg-white/10 hover:text-white active:scale-95"
              >
                <SkipForward size={16} strokeWidth={2.2} />
              </button>
            </div>

            <div className="w-full md:min-w-[240px] md:flex-1">
              <div className="mb-2 flex items-center justify-between gap-3 text-[11px] font-medium tracking-[0.02em]">
                <span className="text-violet-300">{formatTime(storeCurrentTime)}</span>
                <span className="text-void-muted">{formatTime(storeDuration)}</span>
              </div>

              <div className="relative">
                <input
                  aria-label="Song progress"
                  type="range"
                  min="0"
                  max={storeDuration || 0}
                  step="0.1"
                  value={storeDuration > 0 ? Math.min(storeCurrentTime, storeDuration) : 0}
                  onChange={handleSeek}
                  onMouseDown={() => setIsSeeking(true)}
                  onMouseUp={() => setIsSeeking(false)}
                  onTouchStart={() => setIsSeeking(true)}
                  onTouchEnd={() => setIsSeeking(false)}
                  className="music-slider h-6 w-full cursor-pointer rounded-full"
                  style={{ "--range-progress": `${progress}%` }}
                />
              </div>

              {isBuffering && (
                <motion.div
                  className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-white/8"
                  animate={{ opacity: [0.35, 1, 0.35] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                >
                  <motion.div
                    className="h-full w-1/3 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-200"
                    animate={{ x: ["-35%", "180%"] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
                  />
                </motion.div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 md:min-w-[170px]">
              <div className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-void-muted" />
                <input
                  aria-label="Volume"
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="music-slider music-volume h-6 w-16 cursor-pointer rounded-full sm:w-20"
                  style={{ "--range-progress": `${volume}%` }}
                />
              </div>
              <button
                type="button"
                aria-label="Queue"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsQueueOpen(true);
                }}
                className="hidden md:flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-void-text transition hover:bg-white/10"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h2m0-14h4a2 2 0 012 2v12a2 2 0 01-2 2h-4m0-14V5a2 2 0 012-2h4a2 2 0 012 2v2"
                  />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Expand"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExpandedOpen(true);
                }}
                className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-void-text transition hover:bg-white/10 md:hidden"
              >
                <ChevronUp size={18} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}

function formatTime(value) {
  if (
    !Number.isFinite(value) ||
    value < 0
  ) {
    return "0:00";
  }

  const minutes = Math.floor(value / 60);

  const seconds = Math.floor(value % 60)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${seconds}`;
}