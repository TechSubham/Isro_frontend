"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, ChevronDown, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "HOME", href: "#" },
  { label: "MISSION", href: "#" },
  { label: "SATELLITES", href: "#" },
  { label: "DATA VIZ", href: "#" },
];

export function Navbar() {
  const [active, setActive] = useState("HOME");
  const [hovered, setHovered] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <motion.div
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="fixed top-3 left-3 right-3 z-50 sm:top-5 sm:left-5 sm:right-5 lg:top-6 lg:left-6 lg:right-6"
    >
      <nav
        className="
          relative flex items-center justify-between
          w-full px-4 py-2.5 sm:px-6 lg:px-8 lg:py-3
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
        <div className="relative z-10 flex items-center gap-2 shrink-0 min-w-0">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          >
            <Sun className="text-orange-400 w-6 h-6 sm:w-7 sm:h-7 drop-shadow-[0_0_6px_rgba(251,146,60,0.8)]" />
          </motion.div>
          <span className="text-sm font-bold tracking-wide text-white whitespace-nowrap drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] sm:text-lg">
            अंतरिक्ष यात्रा
          </span>
        </div>

        {/* Nav links */}
        <div
          className="relative z-10 hidden lg:flex items-center gap-8 text-sm font-semibold tracking-wide"
          onMouseLeave={() => setHovered(null)}
        >
          {NAV_LINKS.map((link) => {
            const isActive = active === link.label;
            const isHovered = hovered === link.label;
            return (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setActive(link.label)}
                onMouseEnter={() => setHovered(link.label)}
                className={`relative pb-1 transition-colors duration-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] ${
                  isActive ? "text-white" : "text-gray-300 hover:text-white"
                }`}
              >
                {link.label}
                {(isActive || isHovered) && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute left-0 right-0 -bottom-0 h-[2px] bg-orange-400 rounded-full"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </a>
            );
          })}

          <a
            href="#"
            className="flex items-center gap-1 text-gray-300 hover:text-white transition-colors drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
          >
            ABOUT
            <ChevronDown className="w-4 h-4" />
          </a>
          <a
            href="#"
            className="text-gray-300 hover:text-white transition-colors drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
          >
            CONTACT
          </a>
        </div>

        {/* CTA button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          className="
            relative z-10 hidden sm:inline-flex shrink-0
            border border-white/70 text-white
            px-6 py-2 rounded-full font-semibold text-sm
            hover:bg-white hover:text-black hover:shadow-[0_0_20px_rgba(255,255,255,0.4)]
            transition-colors duration-200
          "
        >
          Launch Dashboard
        </motion.button>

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
              {[...NAV_LINKS, { label: "ABOUT", href: "#" }, { label: "CONTACT", href: "#" }].map(
                (link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => {
                      setActive(link.label);
                      setMobileOpen(false);
                    }}
                    className="py-2 px-2 rounded-lg hover:bg-white/10 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                )
              )}
              <button className="mt-1 border border-white/70 text-white px-5 py-2 rounded-full font-semibold">
                Launch Dashboard
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
