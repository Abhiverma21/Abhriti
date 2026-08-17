"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, Play, Clock } from "lucide-react";
import { usePlayerStore } from "@/store/usePlayerStore";

/**
 * @typedef {Object} QueuePanelProps
 * @property {boolean} isOpen
 * @property {Function} onClose
 */

export function QueuePanel({ isOpen, onClose }) {
  const { queue, currentIndex, playQueue } = usePlayerStore();
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [loadingRelated, setLoadingRelated] = useState(false);

  const currentVideo = queue[currentIndex];

  useEffect(() => {
    if (!currentVideo) return;

    const fetchRelated = async () => {
      setLoadingRelated(true);
      try {
        const query = `${currentVideo.title} ${currentVideo.channelTitle} similar`;
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        if (Array.isArray(data)) {
          // Filter out the current video and duplicates
          setRelatedVideos(
            data
              .filter((v) => v.id !== currentVideo.id)
              .slice(0, 8)
          );
        }
      } catch (error) {
        console.error("Failed to fetch related videos:", error);
      } finally {
        setLoadingRelated(false);
      }
    };

    fetchRelated();
  }, [currentVideo]);

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Panel */}
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: isOpen ? 0 : "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="fixed right-0 top-0 bottom-0 z-40 w-full max-w-sm border-l border-white/10 bg-void-surface/40 backdrop-blur-xl md:hidden"
        style={{ willChange: "transform" }}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
            <h3 className="text-sm font-semibold text-void-text">Queue</h3>
            <button
              onClick={onClose}
              className="rounded-lg bg-white/5 p-1.5 text-void-muted transition hover:bg-white/10 md:hidden"
            >
              <X size={18} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {/* Now Playing */}
            {currentVideo && (
              <div className="border-b border-white/10 p-4">
                <p className="mb-3 text-xs font-medium uppercase tracking-widest text-void-muted">
                  Now Playing
                </p>
                <div className="flex gap-3 rounded-lg bg-white/5 p-3">
                  <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md">
                    <Image
                      src={currentVideo.thumbnail}
                      alt={currentVideo.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-semibold text-void-text">
                      {currentVideo.title}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-void-muted">
                      {currentVideo.channelTitle}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Up Next */}
            {queue.length > 0 && (
              <div className="border-b border-white/10 p-4">
                <p className="mb-3 text-xs font-medium uppercase tracking-widest text-void-muted">
                  Up Next ({Math.max(0, queue.length - currentIndex - 1)})
                </p>
                <div className="space-y-2">
                  {queue.slice(currentIndex + 1, currentIndex + 5).map((video, index) => (
                    <motion.button
                      key={`${video.id}-${currentIndex + index + 1}`}
                      whileHover={{ x: 4 }}
                      onClick={() => playQueue(queue, currentIndex + index + 1)}
                      className="group w-full rounded-lg bg-white/5 p-2 text-left transition hover:bg-white/10"
                    >
                      <div className="flex gap-2">
                        <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded">
                          <Image
                            src={video.thumbnail}
                            alt={video.title}
                            fill
                            className="object-cover"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                            <Play size={14} fill="white" className="text-white" />
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-xs font-medium text-void-text">
                            {video.title}
                          </p>
                          <p className="line-clamp-1 text-xs text-void-muted">
                            {video.channelTitle}
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* More Like This */}
            {relatedVideos.length > 0 && (
              <div className="p-4">
                <p className="mb-3 text-xs font-medium uppercase tracking-widest text-void-muted">
                  More Like This
                </p>
                <div className="space-y-2">
                  {relatedVideos.map((video) => (
                    <motion.button
                      key={`related-${video.id}`}
                      whileHover={{ x: 4 }}
                      onClick={() => playQueue([video, ...queue.slice(currentIndex + 1)])}
                      className="group w-full rounded-lg bg-white/5 p-2 text-left transition hover:bg-white/10"
                    >
                      <div className="flex gap-2">
                        <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded">
                          <Image
                            src={video.thumbnail}
                            alt={video.title}
                            fill
                            className="object-cover"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                            <Play size={14} fill="white" className="text-white" />
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-xs font-medium text-void-text">
                            {video.title}
                          </p>
                          <p className="line-clamp-1 text-xs text-void-muted">
                            {video.channelTitle}
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </>
  );
}
