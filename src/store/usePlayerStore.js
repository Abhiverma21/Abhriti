import { create } from "zustand";

/**
 * @typedef {Object} Video
 * @property {string} id
 * @property {string} title
 * @property {string} channelTitle
 * @property {string} thumbnail
 */

/**
 * @typedef {Object} PlayerState
 * @property {Video[]} queue
 * @property {number} currentIndex
 * @property {boolean} isPlaying
 * @property {boolean} isReady
 * @property {number} duration
 * @property {number} currentTime
 * @property {(videos: Video[], startIndex?: number) => void} playQueue
 * @property {() => void} togglePlay
 * @property {() => void} next
 * @property {() => void} prev
 * @property {(ready: boolean) => void} setReady
 * @property {(duration: number) => void} setDuration
 * @property {(currentTime: number) => void} setCurrentTime
 */

export const usePlayerStore = create((set, get) => ({
  queue: [],
  currentIndex: 0,
  isPlaying: false,
  isReady: false,
  duration: 0,
  currentTime: 0,
  playQueue: (videos, startIndex = 0) => {
    set({
      queue: videos,
      currentIndex: startIndex,
      isPlaying: true,
      isReady: false,
      currentTime: 0,
      duration: 0,
    });
  },
  togglePlay: () => {
    const currentState = get().isPlaying;
    set((state) => ({ isPlaying: !state.isPlaying }));
  },
  next: () => {
    const { queue, currentIndex } = get();
    if (!queue.length) {
      return;
    }

    const nextIndex = currentIndex + 1 >= queue.length ? 0 : currentIndex + 1;
    set({ currentIndex: nextIndex, isPlaying: true, isReady: false, currentTime: 0, duration: 0 });
  },
  prev: () => {
    const { queue, currentIndex } = get();
    if (!queue.length) {
      return;
    }

    const prevIndex = currentIndex - 1 < 0 ? queue.length - 1 : currentIndex - 1;
    set({ currentIndex: prevIndex, isPlaying: true, isReady: false, currentTime: 0, duration: 0 });
  },
  setReady: (ready) => {
    set({ isReady: ready });
  },
  setDuration: (duration) => set({ duration }),
  setCurrentTime: (currentTime) => set({ currentTime }),
}));
