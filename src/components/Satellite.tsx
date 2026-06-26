"use client";

import { motion } from "framer-motion";

interface SatelliteProps {
  name: string;
  top: string;
  left: string;
  floatDuration?: number;
  floatDelay?: number;
  size?: number;
}

export function Satellite({
  name,
  top,
  left,
  floatDuration = 5,
  floatDelay = 0,
  size = 1,
}: SatelliteProps) {
  return (
    <motion.div
      className="absolute z-[3] pointer-events-none"
      style={{ top, left }}
      animate={{ y: [0, -18, 0] }}
      transition={{
        duration: floatDuration,
        repeat: Infinity,
        ease: "easeInOut",
        delay: floatDelay,
      }}
    >
      <div
        className="relative"
        style={{ transform: `scale(${size})` }}
      >
        {/* Status glow */}
        <motion.div
          className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-green-400 z-10"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            boxShadow: "0 0 6px rgba(74,222,128,0.8), 0 0 12px rgba(74,222,128,0.4)",
          }}
        />

        {/* Satellite body */}
        <div className="relative flex items-center justify-center">
          {/* Left solar panel */}
          <div
            className="w-8 h-3 rounded-sm"
            style={{
              background:
                "linear-gradient(135deg, #1e3a5f 0%, #2a5a8f 50%, #1e3a5f 100%)",
              boxShadow: "0 0 4px rgba(30,100,200,0.3)",
              border: "1px solid rgba(100,160,220,0.3)",
            }}
          >
            {/* Panel grid lines */}
            <div className="w-full h-full grid grid-cols-4 gap-[1px] opacity-40">
              <div className="bg-blue-300/20" />
              <div className="bg-blue-300/20" />
              <div className="bg-blue-300/20" />
              <div className="bg-blue-300/20" />
            </div>
          </div>

          {/* Body */}
          <div
            className="w-4 h-5 mx-0.5 rounded-sm"
            style={{
              background:
                "linear-gradient(180deg, #d4d4d4 0%, #a0a0a0 50%, #808080 100%)",
              boxShadow: "0 0 8px rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            {/* Antenna */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-[1px] h-3 bg-gray-400" />
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-gray-300" />
          </div>

          {/* Right solar panel */}
          <div
            className="w-8 h-3 rounded-sm"
            style={{
              background:
                "linear-gradient(135deg, #1e3a5f 0%, #2a5a8f 50%, #1e3a5f 100%)",
              boxShadow: "0 0 4px rgba(30,100,200,0.3)",
              border: "1px solid rgba(100,160,220,0.3)",
            }}
          >
            <div className="w-full h-full grid grid-cols-4 gap-[1px] opacity-40">
              <div className="bg-blue-300/20" />
              <div className="bg-blue-300/20" />
              <div className="bg-blue-300/20" />
              <div className="bg-blue-300/20" />
            </div>
          </div>
        </div>

        {/* Label */}
        <div className="text-center mt-2">
          <span
            className="text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full"
            style={{
              color: "rgba(255,200,100,0.9)",
              background: "rgba(255,150,0,0.1)",
              border: "1px solid rgba(255,150,0,0.2)",
            }}
          >
            {name}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
