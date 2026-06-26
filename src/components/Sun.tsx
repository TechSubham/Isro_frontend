"use client";

import { motion } from "framer-motion";

export function Sun() {
  return (
    <div
      className="absolute left-1/2 top-[-16rem] z-[1] h-[30rem] w-[30rem] -translate-x-1/2 sm:top-[-22rem] sm:h-[42rem] sm:w-[42rem] lg:top-[-26rem] lg:h-[54rem] lg:w-[54rem]"
    >
      {/* Far outer haze */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,210,70,0.28) 0%, rgba(255,135,0,0.14) 25%, transparent 72%)",
          transform: "scale(2.2)",
        }}
      />

      {/* Mid corona — slow pulse */}
      <motion.div
        className="absolute inset-0 rounded-full"
        animate={{ scale: [1.08, 1.18, 1.08], opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background:
            "radial-gradient(circle, transparent 43%, rgba(255,190,40,0.34) 52%, rgba(255,110,0,0.18) 64%, transparent 76%)",
        }}
      />

      {/* Inner corona — faster pulse, offset phase */}
      <motion.div
        className="absolute inset-0 rounded-full"
        animate={{ scale: [1.03, 1.10, 1.03], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        style={{
          background:
            "radial-gradient(circle, transparent 40%, rgba(255,235,110,0.28) 47%, rgba(255,150,0,0.16) 55%, transparent 65%)",
        }}
      />

      {/* Sun body — self-contained SVG surface, slowly rotating */}
      <motion.div
        className="absolute inset-[8%] rounded-full overflow-hidden"
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
        style={{
          boxShadow: `
            0 0 80px rgba(255,210,40,0.95),
            0 0 170px rgba(255,140,0,0.7),
            0 0 300px rgba(255,90,0,0.38),
            0 0 460px rgba(255,50,0,0.18)
          `,
        }}
      >
        <svg
          viewBox="0 0 600 600"
          className="absolute inset-0 h-full w-full rounded-full"
          role="img"
          aria-label="Stylized yellow orange sun"
        >
          <defs>
            <radialGradient id="sun-core" cx="38%" cy="34%" r="72%">
              <stop offset="0%" stopColor="#fff8b8" />
              <stop offset="18%" stopColor="#ffe761" />
              <stop offset="42%" stopColor="#ffc21c" />
              <stop offset="70%" stopColor="#ff7a00" />
              <stop offset="100%" stopColor="#df4200" />
            </radialGradient>
            <radialGradient id="sun-rim" cx="50%" cy="50%" r="50%">
              <stop offset="58%" stopColor="rgba(255,255,255,0)" />
              <stop offset="78%" stopColor="rgba(255,160,0,0.22)" />
              <stop offset="100%" stopColor="rgba(105,28,0,0.38)" />
            </radialGradient>
            <filter id="sun-noise" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.018 0.026"
                numOctaves="4"
                seed="12"
              />
              <feColorMatrix
                type="matrix"
                values="1 0 0 0 0.95  0 0.55 0 0 0.28  0 0 0.08 0 0  0 0 0 0.28 0"
              />
            </filter>
            <filter id="sun-soft-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          <circle cx="300" cy="300" r="300" fill="url(#sun-core)" />
          <circle
            cx="300"
            cy="300"
            r="300"
            filter="url(#sun-noise)"
            opacity="0.5"
            style={{ mixBlendMode: "soft-light" }}
          />
          <g opacity="0.55" filter="url(#sun-soft-glow)">
            <path
              d="M82 326c72-54 116-7 180-42 70-39 115-115 223-70"
              fill="none"
              stroke="#fff176"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <path
              d="M105 418c66-88 137-46 207-86 67-39 91-110 184-98"
              fill="none"
              stroke="#ff8f00"
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M154 188c70 48 140 18 211-12 55-23 104-27 151 5"
              fill="none"
              stroke="#ffd54f"
              strokeWidth="10"
              strokeLinecap="round"
            />
          </g>
          <circle cx="300" cy="300" r="300" fill="url(#sun-rim)" />
          <circle
            cx="216"
            cy="176"
            r="92"
            fill="rgba(255,255,210,0.2)"
            filter="url(#sun-soft-glow)"
          />
        </svg>
        {/* Warm color overlay to blend image into scene */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 38% 34%, rgba(255,245,150,0.34) 0%, rgba(255,200,45,0.18) 34%, transparent 58%), radial-gradient(circle at 65% 72%, rgba(255,105,0,0.22) 0%, transparent 52%)",
            mixBlendMode: "screen",
          }}
        />
        {/* Soft amber rim keeps the sphere readable without making it muddy. */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, transparent 52%, rgba(255,140,0,0.18) 76%, rgba(120,35,0,0.28) 100%)",
          }}
        />
      </motion.div>

      {/* Surface flicker — subtle brightness variation */}
      <motion.div
        className="absolute inset-[8%] rounded-full pointer-events-none"
        animate={{ opacity: [0, 0.06, 0, 0.04, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        style={{ background: "rgba(255,220,100,0.5)" }}
      />
    </div>
  );
}
