"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, Music, Users, Settings, Menu } from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/shayari", label: "Shayari", icon: Music },
  { href: "/artists", label: "Artists", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

/**
 * @typedef {Object} NavigationProps
 * @property {boolean} [isOpen]
 * @property {Function} [onClose]
 */

export function Navigation({ isOpen: mobileOpen, onClose: onMobileClose }) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-void-bg/95 backdrop-blur-xl md:hidden">
        <div className="flex items-center justify-around gap-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-1 flex-col items-center justify-center gap-1 min-h-16 px-2 py-2 text-xs font-medium transition ${
                  active
                    ? "text-accent-start"
                    : "text-void-muted hover:text-void-text"
                }`}
              >
                <Icon size={20} />
                <span className="hidden">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: isCollapsed ? 80 : 240 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="sticky top-0 hidden h-screen border-r border-white/10 bg-void-surface/40 backdrop-blur-xl md:block"
      >
        <div className="flex h-full flex-col">
          {/* Logo/Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-6">
            {!isCollapsed && (
              <Link href="/" className="flex items-center gap-2">
                <img src="/image.png" alt="ABHRITI" className="h-8 w-8 rounded-lg object-cover" />
                <span className="text-sm font-bold tracking-tight text-void-text">ABHRITI</span>
              </Link>
            )}
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="rounded-lg bg-white/5 p-1.5 text-void-muted transition hover:bg-white/10 hover:text-void-text"
            >
              <Menu size={18} />
            </button>
          </div>

          {/* Navigation items */}
          <nav className="flex-1 space-y-2 px-3 py-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group relative flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition"
                >
                  {active && (
                    <motion.div
                      layoutId="active-indicator"
                      className="absolute inset-0 rounded-lg bg-accent-start/10"
                    />
                  )}

                  <Icon
                    size={20}
                    className={`relative z-10 transition ${
                      active
                        ? "text-accent-start"
                        : "text-void-muted group-hover:text-void-text"
                    }`}
                  />

                  {!isCollapsed && (
                    <span
                      className={`relative z-10 transition ${
                        active
                          ? "text-accent-start"
                          : "text-void-muted group-hover:text-void-text"
                      }`}
                    >
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          {!isCollapsed && (
            <div className="border-t border-white/10 px-4 py-4 text-xs text-void-muted">
              <p className="font-medium">ABHRITI</p>
              <p className="mt-1 opacity-75">Deep listening</p>
            </div>
          )}
        </div>
      </motion.aside>
    </>
  );
}
