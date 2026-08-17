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
  X,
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
  const [isPlayerVisible, setIsPlayerVisible] = useState(true);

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
              // =================================================
              // READY
              // =================================================

              onReady: (event) => {
                try {
                  event.target.setVolume(volume);
                  setReady(true);

                  const duration =
                    event.target.getDuration();

                  if (
                    typeof duration === "number" &&
                    Number.isFinite(duration) &&
                    duration > 0
                  ) {
                    setDuration(duration);
                  }
                } catch (error) {
                  console.error(
                    "[ABHRITI] Player ready error:",
                    error
                  );
                }
              },

              // =================================================
              // STATE CHANGE
              // =================================================

              onStateChange: (event) => {
                const YTState =
                  window.YT?.PlayerState;

                // BUFFERING
                if (
                  event.data ===
                  YTState?.BUFFERING
                ) {
                  setIsBuffering(true);

                  usePlayerStore.setState({
                    isPlaying: false,
                  });

                  return;
                }

                // Stop buffering
                setIsBuffering(false);

                // PLAYING
                if (
                  event.data ===
                  YTState?.PLAYING
                ) {
                  const duration =
                    event.target.getDuration();

                  if (
                    typeof duration === "number" &&
                    Number.isFinite(duration) &&
                    duration > 0
                  ) {
                    setDuration(duration);
                  }

                  usePlayerStore.setState({
                    isPlaying: true,
                  });

                  setIsPlayerVisible(true);
                }

                // PAUSED
                if (
                  event.data ===
                  YTState?.PAUSED
                ) {
                  usePlayerStore.setState({
                    isPlaying: false,
                  });
                }

                // ENDED
                if (
                  event.data ===
                  YTState?.ENDED
                ) {
                  setCurrentTime(0);

                  usePlayerStore.setState({
                    isPlaying: false,
                  });

                  next();
                }
              },

              // =================================================
              // ERROR
              // =================================================

              onError: (event) => {
                console.error(
                  "[ABHRITI] YouTube error:",
                  event.data
                );

                setIsBuffering(false);
              },
            },
          }
        );
      } catch (error) {
        console.error(
          "[ABHRITI] YouTube player initialization error:",
          error
        );
      }
    };

    // YouTube API callback
    window.onYouTubeIframeAPIReady =
      initializePlayer;

    // API already loaded
    if (window.YT) {
      initializePlayer();
      return;
    }

    // Check existing script
    const existingScript =
      document.getElementById(
        "youtube-iframe-api"
      );

    // Add script
    if (!existingScript) {
      const script =
        document.createElement("script");

      script.id =
        "youtube-iframe-api";

      script.src =
        "https://www.youtube.com/iframe_api";

      script.async = true;

      document.body.appendChild(script);
    }
  }, [
    setReady,
    setDuration,
    setCurrentTime,
    next,
    volume,
  ]);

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
    setIsPlayerVisible(true);

    try {
      playerRef.current.loadVideoById(
        currentVideo.id
      );
    } catch (error) {
      console.error(
        "[ABHRITI] Video loading error:",
        error
      );
    }
  }, [
    currentVideo,
    setCurrentTime,
    setDuration,
  ]);

  // =========================================================
  // UPDATE SONG TIMER + PROGRESS
  // =========================================================

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (
        !playerRef.current ||
        isSeeking ||
        !window.YT
      ) {
        return;
      }

      try {
        const playerState =
          playerRef.current.getPlayerState();

        // Only update while song is playing
        if (
          playerState ===
          window.YT.PlayerState.PLAYING
        ) {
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
        }
      } catch (error) {
        // Ignore temporary YouTube API errors
      }
    }, 250);

    return () => {
      window.clearInterval(timer);
    };
  }, [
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
      !window.YT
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
  }, [volume]);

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
        setIsPlayerVisible(true);
      }
    } catch (error) {
      console.error(
        "[ABHRITI] Play/Pause error:",
        error
      );
    }
  };

  // =========================================================
  // SEEK
  // =========================================================

  const handleSeek = (event) => {
    const newTime =
      Number(event.target.value);

    if (!Number.isFinite(newTime)) {
      return;
    }

    setCurrentTime(newTime);

    if (!playerRef.current) {
      return;
    }

    try {
      playerRef.current.seekTo(
        newTime,
        true
      );
    } catch (error) {
      console.error(
        "[ABHRITI] Seek error:",
        error
      );
    }
  };

  // =========================================================
  // VOLUME CHANGE
  // =========================================================

  const handleVolumeChange = (event) => {
    const newVolume =
      Number(event.target.value);

    setVolume(newVolume);

    if (playerRef.current) {
      try {
        playerRef.current.setVolume(
          newVolume
        );
      } catch (error) {
        console.error(
          "[ABHRITI] Volume error:",
          error
        );
      }
    }
  };

  // =========================================================
  // CLOSE PLAYER
  // =========================================================

  const handleClosePlayer = () => {
    setIsPlayerVisible(false);

    if (playerRef.current) {
      try {
        playerRef.current.pauseVideo();
      } catch (error) {
        console.error(
          "[ABHRITI] Close player error:",
          error
        );
      }
    }

    usePlayerStore.setState({
      isPlaying: false,
    });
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

  // =========================================================
  // UI
  // =========================================================

  return (
    <>
      {/* =====================================================
          HIDDEN YOUTUBE PLAYER
      ====================================================== */}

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

      {/* =====================================================
          EXPANDED PLAYER
      ====================================================== */}

      <NowPlayingExpanded
        isOpen={isExpandedOpen}
        onClose={() =>
          setIsExpandedOpen(false)
        }
      />

      {/* =====================================================
          QUEUE
      ====================================================== */}

      <QueuePanel
        isOpen={isQueueOpen}
        onClose={() =>
          setIsQueueOpen(false)
        }
      />

      {/* =====================================================
          PLAYER
      ====================================================== */}

      {isPlayerVisible && (
        <motion.div
          initial={{
            y: 100,
            opacity: 0,
          }}
          animate={{
            y: 0,
            opacity: 1,
          }}
          transition={{
            duration: 0.28,
            ease: "easeOut",
          }}
          className="
            fixed
            inset-x-0
            bottom-16
            z-40
            px-2
            pb-2
            sm:px-5
            sm:pb-3
            md:bottom-0
            md:left-60
            md:pb-6
          "
        >
          <div
            className="
              relative
              mx-auto
              w-full
              max-w-[1200px]
              overflow-hidden
              rounded-[22px]
              sm:rounded-[30px]
              border
              border-white/10
              bg-[#111318]/90
              px-3
              py-2.5
              sm:px-3
              sm:py-3
              shadow-[0_30px_80px_rgba(10,10,15,0.7)]
              backdrop-blur-2xl
            "
          >
            {/* =================================================
                BACKGROUND GLOW
            ================================================= */}

            <div
              className="
                pointer-events-none
                absolute
                inset-x-10
                top-0
                h-20
                bg-gradient-to-r
                from-violet-500/20
                via-indigo-400/10
                to-blue-500/15
                blur-3xl
              "
            />

            {/* =================================================
                CLOSE BUTTON
            ================================================= */}

            <button
              type="button"
              aria-label="Close player"
              onClick={
                handleClosePlayer
              }
              className="
                absolute
                right-2
                top-2
                z-20
                flex
                h-7
                w-7
                items-center
                justify-center
                rounded-full
                border
                border-white/10
                bg-white/5
                text-white/60
                transition
                hover:bg-white/10
                hover:text-white
                active:scale-95
                md:h-8
                md:w-8
              "
            >
              <X size={15} />
            </button>

            {/* =================================================
                MAIN PLAYER CONTENT
            ================================================= */}

            <div
              className="
                relative
                flex
                flex-col
                gap-2
                md:flex-row
                md:items-center
                md:gap-3
              "
            >
              {/* =================================================
                  SONG INFO
              ================================================= */}

              <div
                className="
                  flex
                  min-w-0
                  items-center
                  gap-2.5
                  md:flex-[1.25]
                  md:gap-3
                "
              >
                <motion.div
                  animate={
                    isPlaying
                      ? {
                          scale: [
                            1,
                            1.03,
                            1,
                          ],
                        }
                      : {
                          scale: 1,
                        }
                  }
                  transition={{
                    duration: 2.4,
                    ease: "easeInOut",
                    repeat:
                      isPlaying
                        ? Infinity
                        : 0,
                  }}
                  className="
                    relative
                    flex-shrink-0
                  "
                >
                  <div
                    className="
                      absolute
                      inset-0
                      -z-10
                      rounded-[14px]
                      bg-gradient-to-br
                      from-violet-500/30
                      via-indigo-400/20
                      to-blue-500/25
                      blur-lg
                    "
                  />

                  <Image
                    src={
                      currentVideo.thumbnail
                    }
                    alt={
                      currentVideo.title
                    }
                    width={52}
                    height={52}
                    className="
                      h-11
                      w-11
                      rounded-[12px]
                      border
                      border-white/10
                      object-cover
                      shadow-[0_12px_28px_rgba(40,40,60,0.35)]
                      sm:h-14
                      sm:w-14
                      sm:rounded-[16px]
                    "
                  />
                </motion.div>

                <div
                  className="
                    min-w-0
                    flex-1
                    pr-8
                  "
                >
                  <p
                    className="
                      truncate
                      text-[13px]
                      font-semibold
                      tracking-[-0.01em]
                      text-void-text
                      sm:text-[14px]
                    "
                  >
                    {currentVideo.title}
                  </p>

                  <p
                    className="
                      mt-0.5
                      truncate
                      text-[11px]
                      text-void-muted
                      sm:text-[12px]
                    "
                  >
                    {
                      currentVideo.channelTitle
                    }
                  </p>
                </div>
              </div>

              {/* =================================================
                  CONTROLS
              ================================================= */}

              <div
                className="
                  flex
                  items-center
                  justify-center
                  gap-2
                  md:gap-3
                "
              >
                {/* PREVIOUS */}

                <button
                  type="button"
                  aria-label="Previous track"
                  onClick={prev}
                  className="
                    flex
                    h-8
                    w-8
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-white/10
                    bg-white/5
                    text-void-text
                    transition
                    hover:bg-white/10
                    hover:text-white
                    active:scale-95
                    sm:h-10
                    sm:w-10
                  "
                >
                  <SkipBack
                    size={15}
                    strokeWidth={2.2}
                  />
                </button>

                {/* PLAY / PAUSE */}

                <motion.button
                  type="button"
                  aria-label={
                    isPlaying
                      ? "Pause"
                      : "Play"
                  }
                  onClick={
                    handlePlayPause
                  }
                  whileHover={{
                    scale: 1.03,
                  }}
                  whileTap={{
                    scale: 0.96,
                  }}
                  className="
                    relative
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-full
                    bg-gradient-to-r
                    from-violet-500
                    via-violet-500
                    to-blue-500
                    text-white
                    shadow-[0_0_24px_rgba(139,92,246,0.45)]
                    sm:h-[52px]
                    sm:w-[52px]
                  "
                >
                  <span
                    className="
                      absolute
                      inset-1
                      rounded-full
                      border
                      border-white/20
                    "
                  />

                  {isPlaying ? (
                    <Pause
                      size={17}
                      strokeWidth={2.5}
                    />
                  ) : (
                    <Play
                      size={17}
                      strokeWidth={2.5}
                      className="ml-0.5"
                    />
                  )}
                </motion.button>

                {/* NEXT */}

                <button
                  type="button"
                  aria-label="Next track"
                  onClick={next}
                  className="
                    flex
                    h-8
                    w-8
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-white/10
                    bg-white/5
                    text-void-text
                    transition
                    hover:bg-white/10
                    hover:text-white
                    active:scale-95
                    sm:h-10
                    sm:w-10
                  "
                >
                  <SkipForward
                    size={15}
                    strokeWidth={2.2}
                  />
                </button>
              </div>

              {/* =================================================
                  PROGRESS / TIMER
              ================================================= */}

              <div
                className="
                  w-full
                  md:min-w-[240px]
                  md:flex-1
                "
              >
                {/* TIMER */}

                <div
                  className="
                    mb-0.5
                    flex
                    items-center
                    justify-between
                    gap-3
                    text-[10px]
                    font-medium
                    tracking-[0.02em]
                    sm:mb-2
                    sm:text-[11px]
                  "
                >
                  <span className="text-violet-300">
                    {formatTime(
                      storeCurrentTime
                    )}
                  </span>

                  <span className="text-void-muted">
                    {formatTime(
                      storeDuration
                    )}
                  </span>
                </div>

                {/* PROGRESS BAR */}

                <div className="relative">
                  <input
                    aria-label="Song progress"
                    type="range"
                    min="0"
                    max={
                      storeDuration > 0
                        ? storeDuration
                        : 1
                    }
                    step="0.1"
                    value={
                      storeDuration > 0
                        ? Math.min(
                            storeCurrentTime,
                            storeDuration
                          )
                        : 0
                    }
                    onChange={
                      handleSeek
                    }
                    onMouseDown={() =>
                      setIsSeeking(true)
                    }
                    onMouseUp={() =>
                      setIsSeeking(false)
                    }
                    onTouchStart={() =>
                      setIsSeeking(true)
                    }
                    onTouchEnd={() =>
                      setIsSeeking(false)
                    }
                    className="
                      music-slider
                      h-5
                      w-full
                      cursor-pointer
                      rounded-full
                      sm:h-6
                    "
                    style={{
                      "--range-progress":
                        `${progress}%`,
                    }}
                  />
                </div>

                {/* BUFFERING */}

                {isBuffering && (
                  <motion.div
                    className="
                      mt-1
                      h-[2px]
                      w-full
                      overflow-hidden
                      rounded-full
                      bg-white/10
                    "
                    animate={{
                      opacity: [
                        0.35,
                        1,
                        0.35,
                      ],
                    }}
                    transition={{
                      duration: 1.4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <motion.div
                      className="
                        h-full
                        w-1/3
                        rounded-full
                        bg-gradient-to-r
                        from-amber-300
                        via-amber-400
                        to-amber-200
                      "
                      animate={{
                        x: [
                          "-35%",
                          "180%",
                        ],
                      }}
                      transition={{
                        duration: 1.1,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  </motion.div>
                )}
              </div>

              {/* =================================================
                  VOLUME + QUEUE
              ================================================= */}

              <div
                className="
                  hidden
                  items-center
                  justify-end
                  gap-2
                  md:flex
                  md:min-w-[170px]
                "
              >
                {/* VOLUME */}

                <div
                  className="
                    flex
                    items-center
                    gap-2
                  "
                >
                  <Volume2
                    className="
                      h-4
                      w-4
                      text-void-muted
                    "
                  />

                  <input
                    aria-label="Volume"
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={volume}
                    onChange={
                      handleVolumeChange
                    }
                    className="
                      music-slider
                      music-volume
                      h-6
                      w-16
                      cursor-pointer
                      rounded-full
                      sm:w-20
                    "
                    style={{
                      "--range-progress":
                        `${volume}%`,
                    }}
                  />
                </div>

                {/* QUEUE */}

                <button
                  type="button"
                  aria-label="Queue"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsQueueOpen(true);
                  }}
                  className="
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-white/10
                    bg-white/5
                    text-void-text
                    transition
                    hover:bg-white/10
                  "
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

                {/* EXPAND */}

                <button
                  type="button"
                  aria-label="Expand"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsExpandedOpen(true);
                  }}
                  className="
                    hidden
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-white/10
                    bg-white/5
                    text-void-text
                    transition
                    hover:bg-white/10
                    sm:flex
                    md:hidden
                  "
                >
                  <ChevronUp size={18} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
}

// =========================================================
// FORMAT TIME
// =========================================================

function formatTime(value) {
  if (
    !Number.isFinite(value) ||
    value < 0
  ) {
    return "0:00";
  }

  const minutes =
    Math.floor(value / 60);

  const seconds =
    Math.floor(value % 60)
      .toString()
      .padStart(2, "0");

  return `${minutes}:${seconds}`;
}