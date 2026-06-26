"use client";

import { motion } from "framer-motion";

export function SolarFlare() {
  const flarePaths = [
    "M860 180 C820 120,760 140,720 220",
    "M930 180 C850 100,780 160,720 280",
    "M1060 180 C1100 100,1180 130,1220 250",
    "M1000 180 C1120 120,1220 180,1280 320",
    "M960 180 C1080 320,1220 500,1180 720 S1080 920,960 980",
    "M960 180 C820 320,680 520,740 740 S860 940,960 980",
    "M960 180 C980 380,1040 580,1010 800 S980 940,960 1050",
  ];

  return (
    <div
      className="absolute inset-0 z-[2] pointer-events-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1920 1080"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {/* Tighter filter regions + lower blur radius = far cheaper per-frame */}
          <filter id="flare-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
          </filter>

          <filter id="flare-glow-wide" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="14" />
          </filter>

          <linearGradient id="flare-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7cc" />
            <stop offset="20%" stopColor="#ffd700" />
            <stop offset="50%" stopColor="#ff8c00" />
            <stop offset="100%" stopColor="#ff3300" />
          </linearGradient>
        </defs>

        {/* Wide plasma glow — ONE filter pass for the whole group instead of 7 */}
        <g filter="url(#flare-glow-wide)">
          {flarePaths.map((path, index) => (
            <motion.path
              key={`glow-${index}`}
              d={path}
              stroke="rgba(255,120,0,0.1)"
              strokeWidth={index >= 4 ? 50 : 26}
              fill="none"
              animate={{ pathLength: [0, 1], opacity: [0.2, 0.9, 0.2] }}
              transition={{
                duration: 4 + index * 0.3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </g>

        {/* Main flare streams — ONE filter pass for the whole group instead of 7 */}
        <g filter="url(#flare-glow)">
          {flarePaths.map((path, index) => (
            <motion.path
              key={`core-${index}`}
              d={path}
              stroke="url(#flare-gradient)"
              strokeWidth={index >= 4 ? 4 : 2.5}
              fill="none"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: [0, 1], opacity: [0.4, 1, 0.4] }}
              transition={{
                duration: 2.5 + index * 0.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </g>

        {/* Plasma particles — ONE shared filter instead of 120 individual ones,
            and a third of the particle count */}
        <g filter="url(#flare-glow)">
          {Array.from({ length: 32 }).map((_, i) => (
            <motion.circle
              key={i}
              cx="960"
              cy="180"
              r="2"
              fill={i % 2 === 0 ? "#ffd700" : "#ff6600"}
              animate={{
                x: [0, i % 2 === 0 ? 150 : -150],
                y: [0, 950],
                opacity: [0, 1, 0],
                scale: [0.5, 1.4, 0.2],
              }}
              transition={{
                duration: 3 + (i % 5),
                repeat: Infinity,
                delay: i * 0.15,
                ease: "linear",
              }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}