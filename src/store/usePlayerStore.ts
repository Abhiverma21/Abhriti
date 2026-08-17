import { create } from "zustand";

export type Video = {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
};

type PlayerState = {
  queue: Video[];
  currentIndex: number;
  isPlaying: boolean;
  isReady: boolean;
};

type PlayerActions = {
  playQueue: (videos: Video[], startIndex?: number) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  setReady: (ready: boolean) => void;
};

export const usePlayerStore = create<PlayerState & PlayerActions>((set, get) => ({
  queue: [],
  currentIndex: 0,
  isPlaying: false,
  isReady: false,
  playQueue: (videos, startIndex = 0) => {
    set({
      queue: videos,
      currentIndex: startIndex,
      isPlaying: true,
      isReady: false,
    });
  },
  togglePlay: () => {
    set((state) => ({ isPlaying: !state.isPlaying }));
  },
  next: () => {
    const { queue, currentIndex } = get();
    if (!queue.length) {
      return;
    }

    const nextIndex = currentIndex + 1 >= queue.length ? 0 : currentIndex + 1;
    set({ currentIndex: nextIndex, isPlaying: true, isReady: false });
  },
  prev: () => {
    const { queue, currentIndex } = get();
    if (!queue.length) {
      return;
    }

    const prevIndex = currentIndex - 1 < 0 ? queue.length - 1 : currentIndex - 1;
    set({ currentIndex: prevIndex, isPlaying: true, isReady: false });
  },
  setReady: (ready) => set({ isReady: ready }),
}));
