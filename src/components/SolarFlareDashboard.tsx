"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  createDemoWindow,
  getSolarPrediction,
  type SolarPrediction,
} from "@/lib/model-api";

export function Panel({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[#181816]/72 shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-md backdrop-saturate-150 ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,149,0,0.08),transparent_34%)]" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

const fluxData = [
  { t: "06:35", soft: 1.1e-7, hard: 2.4e-7 },
  { t: "07:30", soft: 1.4e-7, hard: 3.1e-7 },
  { t: "08:30", soft: 1.9e-7, hard: 3.9e-7 },
  { t: "09:05", soft: 2.6e-7, hard: 5.0e-7 },
  { t: "09:35", soft: 3.4e-7, hard: 6.2e-7 },
  { t: "10:05", soft: 4.2e-7, hard: 7.5e-7 },
  { t: "10:35", soft: 5.5e-7, hard: 9.0e-7 },
  { t: "11:05", soft: 6.8e-7, hard: 1.05e-6 },
  { t: "11:35", soft: 6.1e-7, hard: 1.15e-6 },
  { t: "12:05", soft: 7.4e-7, hard: 1.3e-6 },
  { t: "12:35", soft: 9.2e-7, hard: 1.6e-6 },
  { t: "13:05", soft: 1.4e-6, hard: 2.1e-6 },
  { t: "13:35", soft: 2.0e-6, hard: 2.6e-6 },
  { t: "Now", soft: 1.6e-6, hard: 2.2e-6 },
];

const fluxConfig: ChartConfig = {
  soft: { label: "Soft (1-8 A)", color: "#ef4444" },
  hard: { label: "Hard (0.5-4 A)", color: "#2f80ed" },
};

const forecastConfig: ChartConfig = {
  any: { label: "Any flare", color: "#2f80ed" },
  c_or_above: { label: ">=C class", color: "#f5aa00" },
  m_or_above: { label: ">=M class", color: "#ef4444" },
};

function clamp01(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return 0;
  }

  return Math.max(0, Math.min(1, value));
}

function asPercent(value?: number) {
  return Math.round(clamp01(value) * 100);
}

function formatDecimal(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "-";
  }

  return value.toFixed(3);
}

function getCondition(prediction: SolarPrediction | null) {
  if (!prediction) {
    return { className: "--", subtitle: "Waiting for model", risk: "SYNCING" };
  }

  if (prediction.nowcast.class_name === "none") {
    return {
      className: "Quiet",
      subtitle: "No active flare region",
      risk: "LOW",
    };
  }

  return {
    className: `${prediction.nowcast.class_name}-Class`,
    subtitle: "Active flare region",
    risk:
      prediction.nowcast.class_name === "X"
        ? "SEVERE"
        : prediction.nowcast.class_name === "M"
          ? "HIGH"
          : "ELEVATED",
  };
}

function getStage2Data(prediction: SolarPrediction | null) {
  return [
    {
      label: "B",
      value: asPercent(prediction?.nowcast.stage2.B),
      color: "bg-blue-500",
    },
    {
      label: "C",
      value: asPercent(prediction?.nowcast.stage2.C),
      color: "bg-amber-500",
    },
    {
      label: "M",
      value: asPercent(prediction?.nowcast.stage2.M),
      color: "bg-red-500",
    },
    {
      label: "X",
      value: asPercent(prediction?.nowcast.stage2.X),
      color: "bg-red-900",
    },
  ];
}

function getForecastRows(prediction: SolarPrediction | null) {
  return [
    {
      label: "15 min",
      value: asPercent(prediction?.forecast["15m"]?.c_or_above),
      any: asPercent(prediction?.forecast["15m"]?.any),
      c_or_above: asPercent(prediction?.forecast["15m"]?.c_or_above),
      m_or_above: asPercent(prediction?.forecast["15m"]?.m_or_above),
      available: Boolean(prediction?.forecast["15m"]),
    },
    {
      label: "30 min",
      value: asPercent(prediction?.forecast["30m"]?.c_or_above),
      any: asPercent(prediction?.forecast["30m"]?.any),
      c_or_above: asPercent(prediction?.forecast["30m"]?.c_or_above),
      m_or_above: asPercent(prediction?.forecast["30m"]?.m_or_above),
      available: Boolean(prediction?.forecast["30m"]),
    },
    {
      label: "60 min",
      value: asPercent(prediction?.forecast["60m"]?.c_or_above),
      any: asPercent(prediction?.forecast["60m"]?.any),
      c_or_above: asPercent(prediction?.forecast["60m"]?.c_or_above),
      m_or_above: asPercent(prediction?.forecast["60m"]?.m_or_above),
      available: Boolean(prediction?.forecast["60m"]),
    },
  ];
}

function riskGradient(value: number) {
  if (value >= 70) {
    return "linear-gradient(90deg, #f5aa00, #ef4444)";
  }

  if (value >= 45) {
    return "linear-gradient(90deg, #2fbf83, #f5aa00)";
  }

  return "linear-gradient(90deg, #2fbf83, #79b563)";
}

function DashboardHeader({
  isLoading,
  onRefresh,
}: {
  isLoading: boolean;
  onRefresh: () => void;
}) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const timeoutId = window.setTimeout(tick, 0);
    const intervalId = window.setInterval(tick, 1000);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-4 text-sm">
      <div>
        <h2 className="text-xl font-bold tracking-wide text-white">
          ADITYA L1
        </h2>
        <p className="text-xs tracking-wide text-gray-400">
          Solar Flare Monitor
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right text-xs tabular-nums text-gray-400 sm:block">
          {now ? (
            <>
              <div className="font-semibold text-white">
                {now.toLocaleTimeString("en-IN", { hour12: false })} IST
              </div>
              <div>
                {now.toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </div>
            </>
          ) : (
            <div className="font-semibold text-white">--:--:-- IST</div>
          )}
        </div>

        <span className="flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1.5 text-xs font-semibold text-green-400">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          MODEL API
        </span>

        <motion.button
          whileTap={{ rotate: 180 }}
          onClick={onRefresh}
          disabled={isLoading}
          className="rounded-full border border-white/10 bg-white/5 p-2 text-gray-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          aria-label="Refresh model prediction"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </motion.button>
      </div>
    </div>
  );
}

function StatusCard({ prediction }: { prediction: SolarPrediction | null }) {
  const condition = getCondition(prediction);

  return (
    <Panel className="min-h-[210px] p-6">
      <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-neutral-400">
        Solar Status
      </h3>

      <div className="flex items-center gap-5">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="h-20 w-20 shrink-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 38% 38%, #fffad0 0%, #ffd12c 24%, #ff8c00 58%, #f05200 100%)",
            boxShadow: "0 0 34px rgba(255,154,0,0.45)",
          }}
        />

        <div className="min-w-0">
          <p className="text-2xl font-bold leading-tight text-white">
            {condition.className}
          </p>
          <p className="mt-1 text-sm font-semibold text-neutral-300">
            {condition.subtitle}
          </p>
          <span className="mt-3 inline-flex rounded-md bg-amber-500/20 px-3 py-1.5 text-sm font-bold text-amber-200">
            {condition.risk}
          </span>
        </div>
      </div>
    </Panel>
  );
}

function GaugeCard({ prediction }: { prediction: SolarPrediction | null }) {
  const probability = asPercent(prediction?.nowcast.flare_probability);
  const threshold = asPercent(prediction?.nowcast.threshold);

  return (
    <Panel className="min-h-[210px] p-6">
      <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-neutral-400">
        Flare Probability
      </h3>

      <div className="grid grid-cols-[150px_1fr] items-center gap-4">
        <div className="relative h-[150px] w-[150px]">
          <svg className="h-full w-full -rotate-[135deg]" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="12"
              pathLength="100"
              strokeDasharray="75 100"
              strokeLinecap="round"
            />
            <motion.circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="#f5aa00"
              strokeWidth="12"
              pathLength="100"
              strokeDasharray={`${probability * 0.75} 100`}
              strokeLinecap="round"
              initial={{ strokeDasharray: "0 100" }}
              animate={{ strokeDasharray: `${probability * 0.75} 100` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-3xl font-bold text-white">{probability}%</p>
            <p className="text-xs font-semibold text-neutral-400">P(flare)</p>
          </div>
        </div>

        <div>
          <p className="text-lg font-bold leading-tight text-neutral-200">
            Stage-1
            <br />
            threshold
          </p>
          <div className="relative mt-4 h-2 rounded-full bg-white/15">
            <div
              className="absolute top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-red-500"
              style={{ left: `${threshold}%` }}
            />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${probability}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full rounded-full bg-blue-500"
            />
          </div>
          <div className="mt-3 flex justify-between text-xs font-semibold text-neutral-400">
            <span>0%</span>
            <span>100%</span>
          </div>
          <p className="mt-6 text-sm font-bold text-neutral-300">
            Raw score:
            <br />
            <span className="text-white">
              {formatDecimal(prediction?.nowcast.flare_probability)}
            </span>
          </p>
        </div>
      </div>
    </Panel>
  );
}

function StageBarsCard({ prediction }: { prediction: SolarPrediction | null }) {
  const data = getStage2Data(prediction);

  return (
    <Panel className="min-h-[210px] p-6">
      <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-neutral-400">
        Stage-2 Class Split
      </h3>

      <div className="space-y-4">
        {data.map((item, index) => (
          <div
            key={item.label}
            className="grid grid-cols-[24px_1fr_42px] items-center gap-4"
          >
            <span className="text-base font-bold text-neutral-300">
              {item.label}
            </span>
            <div className="h-5 overflow-hidden rounded bg-white/12">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${item.value}%` }}
                transition={{
                  duration: 0.7,
                  delay: index * 0.08,
                  ease: "easeOut",
                }}
                className={`h-full rounded ${item.color}`}
              />
            </div>
            <span className="text-right text-sm font-bold text-neutral-400">
              {item.value}%
            </span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function ForecastBarsCard({
  prediction,
}: {
  prediction: SolarPrediction | null;
}) {
  const rows = getForecastRows(prediction);
  const strongestRisk = Math.max(
    asPercent(prediction?.forecast["15m"]?.m_or_above),
    asPercent(prediction?.forecast["30m"]?.m_or_above),
    asPercent(prediction?.forecast["60m"]?.m_or_above),
  );

  return (
    <Panel className="p-6">
      <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-neutral-400">
        Forecast - C-Class And Above
      </h3>

      <div className="space-y-4">
        {rows.map((row) => (
          <div
            key={row.label}
            className={`grid grid-cols-[64px_1fr_48px] items-center gap-4 ${
              row.available ? "" : "opacity-45"
            }`}
          >
            <span className="text-sm font-bold text-neutral-300">
              {row.label}
            </span>
            <div className="h-3 overflow-hidden rounded-full bg-white/12">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${row.value}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-full rounded-full"
                style={{ background: riskGradient(row.value) }}
              />
            </div>
            <span className="text-right text-sm font-bold text-white">
              {row.available ? `${row.value}%` : "N/A"}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-7 border-t border-white/10 pt-5">
        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-400">
          M-Class Or Stronger Risk
        </h4>
        <div className="mt-2 flex items-center gap-4">
          <span className="text-5xl font-bold text-white">
            {strongestRisk}%
          </span>
          <span className="rounded-md bg-red-900/70 px-4 py-1.5 text-sm font-bold text-red-100">
            P(&gt;=M)
          </span>
        </div>
      </div>
    </Panel>
  );
}

function FluxChartCard() {
  return (
    <Panel className="p-6">
      <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-neutral-400">
        GOES X-Ray Flux - Last 7 Hours
      </h3>

      <ChartContainer config={fluxConfig} className="h-[250px] w-full">
        <AreaChart data={fluxData} margin={{ left: 8, right: 12, top: 8 }}>
          <defs>
            <linearGradient id="softFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" />
          <XAxis
            dataKey="t"
            tickLine={false}
            axisLine={false}
            stroke="rgba(255,255,255,0.45)"
            fontSize={11}
            interval={1}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            stroke="rgba(255,255,255,0.45)"
            fontSize={11}
            tickFormatter={(v) => Number(v).toExponential(0)}
            width={48}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value, name) => (
                  <div className="flex min-w-32 items-center justify-between gap-3">
                    <span>{String(name)}</span>
                    <span className="font-mono">
                      {Number(value).toExponential(2)}
                    </span>
                  </div>
                )}
              />
            }
          />
          <Area
            dataKey="soft"
            type="monotone"
            stroke="#ef4444"
            strokeWidth={2.5}
            fill="url(#softFill)"
            dot={{ r: 3, fill: "#ef4444" }}
          />
          <Line
            dataKey="hard"
            type="monotone"
            stroke="#2f80ed"
            strokeWidth={2.5}
            strokeDasharray="8 5"
            dot={{ r: 3, fill: "#2f80ed" }}
          />
        </AreaChart>
      </ChartContainer>

      <div className="mt-2 flex gap-5 text-sm font-semibold text-neutral-300">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500" />
          Soft (1-8 A)
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full border-2 border-blue-500 border-dashed" />
          Hard (0.5-4 A)
        </span>
      </div>
    </Panel>
  );
}

function ForecastLineCard({
  prediction,
}: {
  prediction: SolarPrediction | null;
}) {
  const data = getForecastRows(prediction);

  return (
    <Panel className="p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-400">
          Forecast Probability - All Horizons
        </h3>
        <div className="flex flex-wrap gap-4 text-sm font-semibold text-neutral-300">
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-blue-500" />
            Any flare
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-amber-500" />
            &gt;=C class
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-500" />
            &gt;=M class
          </span>
        </div>
      </div>

      <ChartContainer config={forecastConfig} className="h-[310px] w-full">
        <LineChart data={data} margin={{ left: 8, right: 24, top: 8 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            stroke="rgba(255,255,255,0.45)"
            fontSize={12}
          />
          <YAxis
            domain={[0, 100]}
            tickLine={false}
            axisLine={false}
            stroke="rgba(255,255,255,0.45)"
            fontSize={12}
            tickFormatter={(v) => `${v}%`}
            width={50}
          />
          <Line
            type="monotone"
            dataKey="any"
            stroke="var(--color-any)"
            strokeWidth={3}
            dot={{ r: 6, fill: "#2f80ed", stroke: "#181816", strokeWidth: 3 }}
          />
          <Line
            type="monotone"
            dataKey="c_or_above"
            stroke="var(--color-c_or_above)"
            strokeWidth={3}
            strokeDasharray="10 5"
            dot={{ r: 6, fill: "#f5aa00", stroke: "#181816", strokeWidth: 3 }}
          />
          <Line
            type="monotone"
            dataKey="m_or_above"
            stroke="var(--color-m_or_above)"
            strokeWidth={3}
            strokeDasharray="2 5"
            dot={{ r: 6, fill: "#ef4444", stroke: "#181816", strokeWidth: 3 }}
          />
        </LineChart>
      </ChartContainer>
    </Panel>
  );
}

export function SolarFlareDashboard() {
  const [prediction, setPrediction] = useState<SolarPrediction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const inputWindow = useMemo(() => createDemoWindow(), []);

  const loadPrediction = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getSolarPrediction(inputWindow);
      setPrediction(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction failed");
    } finally {
      setIsLoading(false);
    }
  }, [inputWindow]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      loadPrediction();
    }, 0);

    return () => window.clearTimeout(id);
  }, [loadPrediction]);

  return (
    <section
      id="dashboard"
      className="relative z-20 w-full scroll-mt-10 overflow-hidden bg-transparent px-4 py-10 text-neutral-200 sm:px-6 md:px-12"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-space-dark/80 to-transparent"
        aria-hidden="true"
      />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative mx-auto max-w-7xl"
      >
        <DashboardHeader isLoading={isLoading} onRefresh={loadPrediction} />

        {error ? (
          <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <StatusCard prediction={prediction} />
          <GaugeCard prediction={prediction} />
          <StageBarsCard prediction={prediction} />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <ForecastBarsCard prediction={prediction} />
          <FluxChartCard />
        </div>

        <div className="mt-5">
          <ForecastLineCard prediction={prediction} />
        </div>
      </motion.div>
    </section>
  );
}
