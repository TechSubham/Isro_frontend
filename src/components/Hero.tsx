"use client";

import { motion } from "framer-motion";

export function Hero() {
  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
      className="absolute top-[14%] left-10 md:left-20 z-10 max-w-xl pointer-events-auto"
    >
      {/* <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-solar-orange mb-5 bg-orange-500/10 w-fit px-3 py-1 rounded-full border border-orange-500/20">
        <span className="w-2 h-2 rounded-full bg-solar-orange animate-pulse"></span>
        REAL-TIME SPACE WEATHER INTELLIGENCE
      </div> */}
      
    </motion.div>
  );
}
