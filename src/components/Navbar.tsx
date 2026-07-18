"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutDashboard, Menu, Sun, X, Zap } from "lucide-react";

const NAV_LINKS = [
  { label: "Dashboard", href: "#dashboard", icon: LayoutDashboard },
  { label: "Run Prediction", href: "#predict", icon: Zap },
];

// Adjust this to roughly match your navbar's rendered height + a little breathing room
const SCROLL_OFFSET = 100;

export function Navbar() {
  const [active, setActive] = useState("Dashboard");
  const [hovered, setHovered] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    label: string
  ) => {
    e.preventDefault();
    setActive(label);
    setMobileOpen(false);

    const target = document.querySelector(href);
    if (target) {
      const y =
        target.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <motion.div
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="pointer-events-auto fixed top-3 left-3 right-3 z-50 sm:top-5 sm:left-5 sm:right-5 lg:top-6 lg:left-6 lg:right-6"
    >
      <nav
        className="
          relative flex items-center justify-between
          w-full px-4 py-2.5 sm:px-5 lg:px-6 lg:py-3
          rounded-full
          bg-black/40
          backdrop-blur-xl backdrop-saturate-150
          border border-white/10
          shadow-[0_8px_32px_rgba(0,0,0,0.45)]
        "
      >
        {/* subtle inner glow ring for separation from bright backgrounds */}
        <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/10 to-transparent opacity-40" />

        {/* Logo */}
        <div className="relative z-10 flex min-w-0 shrink-0 items-center gap-2">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          >
            <Sun className="text-orange-400 w-6 h-6 sm:w-7 sm:h-7 drop-shadow-[0_0_6px_rgba(251,146,60,0.8)]" />
          </motion.div>
          <span className="flex min-w-0 flex-col leading-none">
            <span className="text-sm font-bold tracking-wide text-white whitespace-nowrap drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] sm:text-base">
              अंतरिक्ष यात्रा
            </span>
            {/* <span className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-200/80 sm:block">
              Flare Monitor
            </span> */}
          </span>
        </div>

        {/* Nav links */}
        <div
          className="relative z-10 hidden items-center gap-2 text-sm font-semibold tracking-wide sm:flex"
          onMouseLeave={() => setHovered(null)}
        >
          {NAV_LINKS.map((link) => {
            const isActive = active === link.label;
            const isHovered = hovered === link.label;
            const Icon = link.icon;
            return (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href, link.label)}
                onMouseEnter={() => setHovered(link.label)}
                className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 transition-colors duration-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] ${
                  isActive
                    ? "bg-orange-500/15 text-white"
                    : "text-gray-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
                {(isActive || isHovered) && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute inset-x-4 bottom-1 h-[2px] rounded-full bg-orange-400"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </a>
            );
          })}
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="relative z-10 lg:hidden text-white p-2"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="lg:hidden mt-3 rounded-3xl bg-black/70 backdrop-blur-xl border border-white/10 overflow-hidden"
          >
            <div className="flex flex-col p-4 gap-3 text-sm font-semibold text-gray-200">
              {NAV_LINKS.map((link) => {
                const Icon = link.icon;

                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href, link.label)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 transition-colors ${
                      active === link.label
                        ? "bg-orange-500/15 text-white"
                        : "hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}