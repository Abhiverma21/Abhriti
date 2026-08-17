"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  Share2,
  Repeat,
  Repeat1,
  Shuffle,
} from "lucide-react";
import { usePlayerStore } from "@/store/usePlayerStore";
import { CircularProgress } from "@/components/CircularProgress";

/**
 * @typedef {Object} NowPlayingExpandedProps
 * @property {boolean} isOpen
 * @property {Function} onClose
 */

export function NowPlayingExpanded({ isOpen, onClose }) {
  const {
    queue,
    currentIndex,
    isPlaying,
    duration,
    currentTime,
    togglePlay,
    next,
    prev,
  } = usePlayerStore();

  const [liked, setLiked] = useState(false);
  const [repeatMode, setRepeatMode] = useState("off");
  const [shuffle, setShuffle] = useState(false);

  const currentVideo = queue[currentIndex];

  if (!currentVideo) return null;

  const handleRepeatToggle = () => {
    setRepeatMode((prev) => {
      if (prev === "off") return "all";
      if (prev === "all") return "one";
      return "off";
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm md:left-60"
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed left-0 right-0 top-0 bottom-0 z-50 flex flex-col items-center justify-center px-4 pb-12 pt-20 md:left-60 md:px-6 md:pt-12"
          >
            {/* Center container matching main content width */}
            <div className="w-full max-w-6xl flex flex-col items-center justify-center h-full relative">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute right-6 top-6 rounded-full bg-white/10 p-2 text-void-text transition hover:bg-white/20"
              >
                <X size={20} />
              </button>

            {/* Album art with circular progress */}
            <div className="relative mb-12 flex items-center justify-center">
              {/* Glow effect */}
              <div className="absolute -inset-12 rounded-full bg-gradient-accent opacity-20 blur-3xl" />

              {/* Circular progress ring */}
              <div className="absolute">
                <CircularProgress
                  current={currentTime}
                  duration={duration}
                  size={240}
                  strokeWidth={3}
                />
              </div>

              {/* Album art */}
              <div className="relative z-10 flex h-48 w-48 items-center justify-center overflow-hidden rounded-2xl">
                <Image
                  src={currentVideo.thumbnail}
                  alt={currentVideo.title}
                  fill
                  className="object-cover"
                />
                {/* Inner shadow */}
                <div className="absolute inset-0 rounded-2xl shadow-inner-border" />
              </div>

              {/* Center play button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={togglePlay}
                className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-accent text-white shadow-lg hover:shadow-glow-accent"
              >
                {isPlaying ? <Pause size={28} fill="white" /> : <Play size={28} fill="white" />}
              </motion.button>
            </div>

            {/* Song info */}
            <div className="mb-12 max-w-md text-center">
              <h2 className="line-clamp-2 text-2xl font-bold leading-tight text-void-text md:text-3xl">
                {currentVideo.title}
              </h2>
              <p className="mt-2 text-sm text-void-muted">{currentVideo.channelTitle}</p>
            </div>

            {/* Time display */}
            <div className="mb-8 flex items-center gap-4 text-xs text-void-muted">
              <span>{formatTime(currentTime)}</span>
              <div className="h-px w-32 bg-white/10" />
              <span>{formatTime(duration)}</span>
            </div>

            {/* Control buttons */}
            <div className="mb-12 flex items-center justify-center gap-4">
              {/* Skip back */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={prev}
                className="rounded-full bg-white/10 p-3 text-void-text transition hover:bg-white/20 hover:text-accent-start"
              >
                <SkipBack size={20} />
              </motion.button>

              {/* Play/Pause - large */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={togglePlay}
                className="rounded-full bg-gradient-accent px-8 py-3 text-white transition hover:shadow-glow-accent"
              >
                <motion.div className="flex items-center gap-2">
                  {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" />}
                  <span className="text-sm font-semibold">{isPlaying ? "Pause" : "Play"}</span>
                </motion.div>
              </motion.button>

              {/* Skip forward */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={next}
                className="rounded-full bg-white/10 p-3 text-void-text transition hover:bg-white/20 hover:text-accent-start"
              >
                <SkipForward size={20} />
              </motion.button>
            </div>

            {/* Bottom controls */}
            <div className="flex items-center justify-center gap-6">
              {/* Like button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setLiked(!liked)}
                className="rounded-full bg-white/5 p-3 text-void-text transition hover:bg-white/10"
              >
                <Heart
                  size={20}
                  className={liked ? "fill-accent-start text-accent-start" : ""}
                />
              </motion.button>

              {/* Shuffle button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShuffle(!shuffle)}
                className={`rounded-full p-3 transition ${
                  shuffle
                    ? "bg-accent-start/20 text-accent-start"
                    : "bg-white/5 text-void-text hover:bg-white/10"
                }`}
              >
                <Shuffle size={20} />
              </motion.button>

              {/* Repeat button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleRepeatToggle}
                className={`rounded-full p-3 transition ${
                  repeatMode !== "off"
                    ? "bg-accent-start/20 text-accent-start"
                    : "bg-white/5 text-void-text hover:bg-white/10"
                }`}
              >
                {repeatMode === "one" ? (
                  <Repeat1 size={20} />
                ) : (
                  <Repeat size={20} />
                )}
              </motion.button>

              {/* Share button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: currentVideo.title,
                      text: `Listening to ${currentVideo.title} on ABHRITI`,
                      url: window.location.href,
                    });
                  }
                }}
                className="rounded-full bg-white/5 p-3 text-void-text transition hover:bg-white/10"
              >
                <Share2 size={20} />
              </motion.button>
            </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function formatTime(seconds) {
  if (!seconds || !Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
