"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Activity, Clock, Satellite, Sun } from "lucide-react";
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

export function StatsPanel() {
  const [prediction, setPrediction] = useState<SolarPrediction | null>(null);

  useEffect(() => {
    const id = window.setTimeout(async () => {
      try {
        const result = await getSolarPrediction(createDemoWindow());
        setPrediction(result);
      } catch {
        setPrediction(null);
      }
    }, 0);

    return () => window.clearTimeout(id);
  }, []);

  const stats = useMemo(
    () => [
      {
        icon: Sun,
        value: prediction?.nowcast.class_name === "none"
          ? "None"
          : `${prediction?.nowcast.class_name ?? "--"}`,
        label: "Nowcast Class",
        color: "text-orange-500",
        sparkline: "border-orange-500",
      },
      {
        icon: Satellite,
        value: "1",
        label: "Active Satellites",
        color: "text-blue-500",
        sparkline: "border-blue-500",
      },
      {
        icon: Activity,
        value: `${asPercent(prediction?.nowcast.flare_probability)}%`,
        label: "Flare Probability",
        color: "text-teal-400",
        sparkline: "border-teal-400",
      },
      {
        icon: Clock,
        value: `${asPercent(prediction?.forecast["60m"]?.m_or_above)}%`,
        label: "60m M+ Risk",
        color: "text-purple-500",
        sparkline: "border-purple-500",
      },
    ],
    [prediction],
  );

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
      className="absolute left-4 right-4 top-24 z-20 grid grid-cols-2 gap-3 rounded-2xl p-4 pointer-events-auto glass-panel sm:left-6 sm:right-auto sm:top-auto sm:bottom-8 sm:w-[15rem] sm:grid-cols-1 sm:p-5 md:left-20"
    >
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className={`flex min-w-0 flex-col gap-1.5 ${
              idx !== stats.length - 1
                ? "border-b border-gray-700/50 pb-3"
                : ""
            }`}
          >
            <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${stat.color}`} />
            <span className="text-xl font-bold text-white sm:text-2xl">
              {stat.value}
            </span>
            <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider leading-tight">
              {stat.label}
            </span>
            <div
              className={`mt-1 h-[2px] w-full opacity-50 ${stat.sparkline}`}
              style={{
                borderBottom: "2px solid currentColor",
                borderRadius: "999px",
              }}
            />
          </div>
        );
      })}
    </motion.div>
  );
}
