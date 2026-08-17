"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

export function AppFrame({ children }: { children: React.ReactNode }) {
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
      <header
        className={`sticky top-0 z-40 border-b border-white/10 backdrop-blur-xl transition-all duration-300 ${
          scrolled ? "bg-[#0a0a0f]/80 shadow-[0_10px_30px_rgba(17,17,23,0.45)]" : "bg-transparent"
        }`}
      >
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-8">
          <Link href="/" className="text-lg font-bold tracking-[0.18em] text-void-text">
            TANHAI
          </Link>

          <div className="flex items-center gap-4 text-sm text-void-muted">
            <Link href="/" className="transition hover:text-void-text">
              Home
            </Link>
            <Link href="/shayari" className="transition hover:text-void-text">
              Shayari
            </Link>
          </div>
        </nav>
      </header>

      <div className="mx-auto max-w-6xl px-4 pb-32 pt-6 md:px-8">
        <AnimatePresence mode="wait">
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="min-h-[calc(100vh-8rem)]"
          >
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
}
