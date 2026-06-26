"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  createDemoWindow,
  getSolarPrediction,
  type SolarPrediction,
} from "@/lib/model-api";

function asPercent(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return 0;
  }

  return Math.round(Math.max(0, Math.min(1, value)) * 100);
}

export function LiveFeedPanel() {
  const [prediction, setPrediction] = useState<SolarPrediction | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    const id = window.setTimeout(async () => {
      try {
        const result = await getSolarPrediction(createDemoWindow());
        setPrediction(result);
        setLastUpdated(new Date());
      } catch {
        setPrediction(null);
      }
    }, 0);

    return () => window.clearTimeout(id);
  }, []);

  const feed = useMemo(() => {
    const className = prediction?.nowcast.class_name;
    const flareProbability = asPercent(prediction?.nowcast.flare_probability);
    const cRisk = asPercent(prediction?.forecast["60m"]?.c_or_above);

    if (!prediction) {
      return {
        title: "Model Feed Syncing",
        headline: "Awaiting Prediction",
        detail: "Backend model API not loaded yet",
        badge: "bg-blue-500",
      };
    }

    if (className && className !== "none") {
      return {
        title: "Solar Flare Detected",
        headline: `${className}-Class Nowcast`,
        detail: `${flareProbability}% flare confidence · ${cRisk}% C+ risk in 60m`,
        badge: "bg-orange-500",
      };
    }

    return {
      title: "No Active Flare",
      headline: "Quiet Nowcast",
      detail: `${flareProbability}% flare confidence · ${cRisk}% C+ risk in 60m`,
      badge: "bg-green-500",
    };
  }, [prediction]);

  return (
    <motion.div
      initial={{ x: 50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
      className="absolute bottom-6 left-4 right-4 z-20 rounded-2xl p-4 pointer-events-auto glass-panel sm:left-auto sm:right-6 sm:bottom-8 sm:max-w-sm sm:p-6 md:right-20"
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span className="text-xs font-bold tracking-widest text-green-500 uppercase">
          Model Live Feed
        </span>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-full bg-orange-600 shadow-[0_0_15px_rgba(255,100,0,0.6)] sm:h-16 sm:w-16">
          <div className={`absolute inset-5 rounded-full ${feed.badge}`} />
          <div className="absolute inset-0 bg-gradient-to-tr from-yellow-500 to-red-600 opacity-80 mix-blend-overlay" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,black_100%)] opacity-40" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-solar-yellow mb-1">
            {feed.title}
          </h4>
          <p className="mb-1 text-lg font-bold text-white sm:text-xl">
            {feed.headline}
          </p>
          <p className="text-xs text-gray-400">{feed.detail}</p>
          <p className="mt-1 text-[10px] text-gray-500">
            {lastUpdated
              ? `${lastUpdated.toLocaleTimeString("en-IN", {
                  hour12: false,
                })} IST`
              : "Waiting for API"}
          </p>
        </div>
      </div>

      <a
        href="#dashboard"
        className="mt-6 text-sm text-gray-300 hover:text-white transition-colors flex items-center gap-2"
      >
        View model dashboard <span>→</span>
      </a>
    </motion.div>
  );
}
