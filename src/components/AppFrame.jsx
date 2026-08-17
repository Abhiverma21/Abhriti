"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";

export function AppFrame({ children }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-void-bg text-void-text">
      {/* Background effects */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-180px] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="absolute right-[-80px] top-24 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="absolute bottom-20 left-[-80px] h-80 w-80 rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>

      {/* Main layout grid */}
      <div className="relative flex h-screen flex-col md:flex-row md:overflow-hidden">
        {/* Sidebar navigation */}
        <Navigation />

        {/* Main content area */}
        <div className="flex flex-1 flex-col overflow-hidden md:h-screen">
          {/* Top bar */}
          <header
            className={`sticky top-0 z-30 border-b border-white/10 backdrop-blur-xl transition-all duration-300 ${
              scrolled 
                ? "bg-void-surface/40 shadow-[0_16px_40px_rgba(11,11,18,0.58)]" 
                : "bg-void-surface/20"
            }`}
          >
            <div className="flex items-center justify-between gap-2 sm:gap-4 px-3 py-3 sm:px-4 md:px-6">
              {/* Logo (mobile) */}
              <Link href="/" className="flex md:hidden flex-shrink-0 items-center gap-2">
                <img src="/image.png" alt="ABHRITI" className="h-8 w-8 rounded-lg object-cover" />
              </Link>

              {/* Profile icon */}
              <button className="flex ml-auto flex-shrink-0 h-10 w-10 items-center justify-center rounded-full bg-gradient-accent text-white transition hover:shadow-glow-accent overflow-hidden">
                <img src="/image.png" alt="Profile" className="h-full w-full object-cover" />
              </button>
            </div>
          </header>

          {/* Page content */}
          <main className="relative flex-1 overflow-y-auto overflow-x-hidden pb-[140px] md:pb-20">
            <div className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={pathname}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  {children}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </div>

        {/* Queue panel (desktop) - added to layout but positioned via QueuePanel component */}
      </div>
    </div>
  );
}
