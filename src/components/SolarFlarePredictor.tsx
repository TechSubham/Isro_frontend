"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, CalendarClock, Download, FileJson, FileText, Loader2, Zap } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getSolarPrediction,
  type SolarPrediction,
  type SolarWindow,
} from "@/lib/model-api";
import { Panel } from "@/components/SolarFlareDashboard";

// ---------------------------------------------------------------------------
// Synthetic window generator
// ---------------------------------------------------------------------------

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFromDateTime(dateStr: string, timeStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  return ((y * 10000 + m * 100 + d) * 1440 + hh * 60 + mm) >>> 0;
}

function generateWindowFromDateTime(dateStr: string, timeStr: string): SolarWindow {
  const seed = seedFromDateTime(dateStr, timeStr);
  const rand = mulberry32(seed);
  const [hh] = timeStr.split(":").map(Number);
  const activityBias = 0.3 + 0.7 * Math.sin((hh / 24) * Math.PI) ** 2;

  const soft: number[] = [];
  const hard: number[] = [];
  const mask: number[] = [];

  for (let i = 0; i < 60; i++) {
    const phase = i / 59;
    const rise = Math.pow(phase, 1.7) * activityBias;
    const noise = (rand() - 0.5) * 0.05;
    const pulse = Math.sin(phase * Math.PI * 4 + (seed % 7)) * 0.04;

    soft.push(Number((0.08 + rise * 0.65 + pulse + noise).toFixed(6)));
    hard.push(Number((0.05 + rise * 0.5 + Math.max(0, pulse * 1.4) + noise * 0.6).toFixed(6)));
    mask.push(1);
  }

  return { soft, hard, mask };
}

// ---------------------------------------------------------------------------
// Chart configs
// ---------------------------------------------------------------------------

const stage1Config: ChartConfig = {
  none: { label: "No flare", color: "#2fbf83" },
  flare: { label: "Flare", color: "#ef4444" },
};

const stage2Config: ChartConfig = {
  B: { label: "B-class", color: "#2f80ed" },
  C: { label: "C-class", color: "#f5aa00" },
  M: { label: "M-class", color: "#ef4444" },
  X: { label: "X-class", color: "#7f1d1d" },
};

const forecastConfig: ChartConfig = {
  any: { label: "Any flare", color: "#2f80ed" },
  c_or_above: { label: ">=C class", color: "#f5aa00" },
  m_or_above: { label: ">=M class", color: "#ef4444" },
};

const RISK_BADGE: Record<string, string> = {
  LOW: "bg-emerald-500/20 text-emerald-300",
  ELEVATED: "bg-amber-500/20 text-amber-200",
  HIGH: "bg-orange-500/20 text-orange-200",
  SEVERE: "bg-red-500/20 text-red-200",
};

function asPercent(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value)) return 0;
  return Math.round(Math.max(0, Math.min(1, value)) * 100);
}

function getCondition(prediction: SolarPrediction) {
  if (prediction.nowcast.class_name === "none") {
    return { label: "Quiet", subtitle: "No active flare region", risk: "LOW" };
  }
  return {
    label: `${prediction.nowcast.class_name}-Class`,
    subtitle: "Active flare region",
    risk:
      prediction.nowcast.class_name === "X"
        ? "SEVERE"
        : prediction.nowcast.class_name === "M"
          ? "HIGH"
          : "ELEVATED",
  };
}

function getStage1Data(prediction: SolarPrediction) {
  return [
    { name: "none" as const, probability: prediction.nowcast.stage1.none },
    { name: "flare" as const, probability: prediction.nowcast.stage1.flare },
  ];
}

function getStage2Data(prediction: SolarPrediction) {
  const { B, C, M, X } = prediction.nowcast.stage2;
  return [
    { name: "B" as const, probability: B },
    { name: "C" as const, probability: C },
    { name: "M" as const, probability: M },
    { name: "X" as const, probability: X },
  ];
}

function getForecastData(prediction: SolarPrediction) {
  return (["15m", "30m", "60m"] as const)
    .map((key) => prediction.forecast[key])
    .filter((h): h is NonNullable<typeof h> => Boolean(h))
    .map((h) => ({
      horizon: `${h.horizon_minutes}m`,
      any: h.any,
      c_or_above: h.c_or_above,
      m_or_above: h.m_or_above,
    }));
}

// ---------------------------------------------------------------------------
// Download helpers
// ---------------------------------------------------------------------------

function buildExportPayload(
  prediction: SolarPrediction,
  date: string,
  time: string,
  condition: ReturnType<typeof getCondition>
) {
  return {
    meta: {
      generated_at: new Date().toISOString(),
      observation_date: date,
      observation_time_utc: time,
    },
    nowcast: {
      risk_level: condition.risk,
      class_label: condition.label,
      subtitle: condition.subtitle,
      class_name: prediction.nowcast.class_name,
      stage1: {
        no_flare_probability: asPercent(prediction.nowcast.stage1.none),
        flare_probability: asPercent(prediction.nowcast.stage1.flare),
      },
      stage2_class_distribution: {
        B_percent: asPercent(prediction.nowcast.stage2.B),
        C_percent: asPercent(prediction.nowcast.stage2.C),
        M_percent: asPercent(prediction.nowcast.stage2.M),
        X_percent: asPercent(prediction.nowcast.stage2.X),
      },
    },
    forecast: getForecastData(prediction).map((row) => ({
      horizon: row.horizon,
      any_flare_percent: asPercent(row.any),
      c_or_above_percent: asPercent(row.c_or_above),
      m_or_above_percent: asPercent(row.m_or_above),
    })),
  };
}

function downloadJSON(prediction: SolarPrediction, date: string, time: string, condition: ReturnType<typeof getCondition>) {
  const payload = buildExportPayload(prediction, date, time, condition);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `solar-flare-prediction-${date}-${time.replace(":", "")}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadPDF(prediction: SolarPrediction, date: string, time: string, condition: ReturnType<typeof getCondition>) {
  const payload = buildExportPayload(prediction, date, time, condition);
  const { nowcast, forecast, meta } = payload;

  const riskColors: Record<string, string> = {
    LOW: "#10b981",
    ELEVATED: "#f59e0b",
    HIGH: "#f97316",
    SEVERE: "#ef4444",
  };
  const riskColor = riskColors[condition.risk] ?? "#94a3b8";

  const forecastRows = forecast
    .map(
      (row) => `
      <tr>
        <td>${row.horizon}</td>
        <td>${row.any_flare_percent}%</td>
        <td>${row.c_or_above_percent}%</td>
        <td>${row.m_or_above_percent}%</td>
      </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Solar Flare Prediction Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #1a1a2e; padding: 40px; }
    .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid #1e3a5f; padding-bottom: 18px; margin-bottom: 28px; }
    .header h1 { font-size: 22px; font-weight: 700; color: #1e3a5f; }
    .header .meta { font-size: 12px; color: #64748b; text-align: right; line-height: 1.6; }
    .risk-badge { display: inline-block; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 700; color: #fff; background: ${riskColor}; margin-bottom: 6px; }
    .section-title { font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #64748b; margin: 24px 0 10px; }
    .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px 20px; display: flex; align-items: center; gap: 20px; }
    .summary-box .label { font-size: 26px; font-weight: 800; color: #1e3a5f; }
    .summary-box .sub { font-size: 13px; color: #64748b; margin-top: 2px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 4px; }
    .stat-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; }
    .stat-card .stat-label { font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px; }
    .stat-card .stat-row { display: flex; justify-content: space-between; align-items: center; margin: 4px 0; font-size: 13px; }
    .stat-card .stat-row .val { font-weight: 700; font-size: 14px; color: #1e3a5f; }
    table { width: 100%; border-collapse: collapse; margin-top: 4px; font-size: 13px; }
    thead tr { background: #1e3a5f; color: #fff; }
    thead th { padding: 9px 14px; text-align: left; font-weight: 600; font-size: 12px; letter-spacing: 0.05em; }
    tbody tr:nth-child(even) { background: #f8fafc; }
    tbody td { padding: 9px 14px; color: #334155; border-bottom: 1px solid #e2e8f0; }
    .bar-wrap { display: flex; align-items: center; gap: 10px; margin: 6px 0; }
    .bar-label { width: 60px; font-size: 12px; color: #475569; }
    .bar-track { flex: 1; height: 10px; background: #e2e8f0; border-radius: 5px; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 5px; }
    .footer { margin-top: 36px; padding-top: 14px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Solar Flare Prediction Report</h1>
      <div style="font-size:12px;color:#64748b;margin-top:4px;">AI-powered space weather nowcast &amp; forecast</div>
    </div>
    <div class="meta">
      Observation: <strong>${meta.observation_date} ${meta.observation_time_utc} UTC</strong><br/>
      Generated: ${new Date(meta.generated_at).toLocaleString()}
    </div>
  </div>

  <div>
    <span class="risk-badge">${condition.risk} RISK</span>
  </div>
  <div class="summary-box" style="margin-top:10px;">
    <div>
      <div class="label">${nowcast.class_label}</div>
      <div class="sub">${nowcast.subtitle ?? (nowcast.class_name === "none" ? "No active flare region" : "Active flare region")}</div>
    </div>
  </div>

  <div class="section-title">Stage 1 — Flare vs. No Flare</div>
  <div class="stat-card">
    <div class="bar-wrap">
      <div class="bar-label">No Flare</div>
      <div class="bar-track"><div class="bar-fill" style="width:${nowcast.stage1.no_flare_probability}%;background:#10b981;"></div></div>
      <div style="font-size:13px;font-weight:700;width:38px;text-align:right;">${nowcast.stage1.no_flare_probability}%</div>
    </div>
    <div class="bar-wrap">
      <div class="bar-label">Flare</div>
      <div class="bar-track"><div class="bar-fill" style="width:${nowcast.stage1.flare_probability}%;background:#ef4444;"></div></div>
      <div style="font-size:13px;font-weight:700;width:38px;text-align:right;">${nowcast.stage1.flare_probability}%</div>
    </div>
  </div>

  <div class="section-title">Stage 2 — Class Distribution</div>
  <div class="stat-card">
    ${[
      ["B-class", nowcast.stage2_class_distribution.B_percent, "#2f80ed"],
      ["C-class", nowcast.stage2_class_distribution.C_percent, "#f5aa00"],
      ["M-class", nowcast.stage2_class_distribution.M_percent, "#ef4444"],
      ["X-class", nowcast.stage2_class_distribution.X_percent, "#7f1d1d"],
    ]
      .map(
        ([label, val, color]) => `
    <div class="bar-wrap">
      <div class="bar-label">${label}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${val}%;background:${color};"></div></div>
      <div style="font-size:13px;font-weight:700;width:38px;text-align:right;">${val}%</div>
    </div>`
      )
      .join("")}
  </div>

  <div class="section-title">Forecast by Horizon</div>
  <table>
    <thead>
      <tr>
        <th>Horizon</th>
        <th>Any Flare</th>
        <th>≥ C-class</th>
        <th>≥ M-class</th>
      </tr>
    </thead>
    <tbody>
      ${forecastRows}
    </tbody>
  </table>

  <div class="footer">
    Generated by Solar Flare Prediction System · For research and monitoring purposes only
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (win) {
    win.addEventListener("load", () => {
      win.print();
      URL.revokeObjectURL(url);
    });
  } else {
    // Fallback: download the HTML file directly
    const a = document.createElement("a");
    a.href = url;
    a.download = `solar-flare-prediction-${date}-${time.replace(":", "")}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function SolarFlarePredictor() {
  const now = new Date();
  const [date, setDate] = useState(now.toISOString().slice(0, 10));
  const [time, setTime] = useState(now.toISOString().slice(11, 16));
  const [prediction, setPrediction] = useState<SolarPrediction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const window = generateWindowFromDateTime(date, time);
      const result = await getSolarPrediction(window);
      setPrediction(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction failed");
      setPrediction(null);
    } finally {
      setIsLoading(false);
    }
  }

  const condition = prediction ? getCondition(prediction) : null;

  return (
    <section
      id="predict"
      className="relative z-20 w-full scroll-mt-10 bg-transparent px-4 py-10 text-neutral-200 sm:px-6 md:px-12"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative mx-auto max-w-7xl"
      >
        <div className="mb-5">
          <h2 className="text-xl font-bold tracking-wide text-white">Run A Prediction</h2>
          <p className="text-xs tracking-wide text-gray-400">
            Pick a date and time — the model nowcasts that window and forecasts 15/30/60 minutes ahead
          </p>
        </div>

        <Panel className="p-6">
          <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="predict-date" className="text-xs font-semibold text-neutral-400">
                Date
              </Label>
              <Input
                id="predict-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="predict-time" className="text-xs font-semibold text-neutral-400">
                Time (UTC)
              </Label>
              <Input
                id="predict-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className="border-white/10 bg-white/5 text-white"
              />
            </div>
            <Button type="submit" disabled={isLoading} className="gap-2">
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Running model...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" /> Predict
                </>
              )}
            </Button>
          </form>
        </Panel>

        {error ? (
          <div className="mt-5 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        ) : null}

        {prediction && condition ? (
          <>
            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
              {/* Nowcast summary + Stage 1 */}
              <Panel className="p-6">
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-400">
                    Nowcast — {date} {time} UTC
                  </h3>
                  <span className={`rounded-md px-3 py-1 text-xs font-bold ${RISK_BADGE[condition.risk]}`}>
                    {condition.risk}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <CalendarClock className="h-10 w-10 text-neutral-500" />
                  <div>
                    <p className="text-2xl font-bold text-white">{condition.label}</p>
                    <p className="text-sm font-semibold text-neutral-400">{condition.subtitle}</p>
                  </div>
                </div>

                <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-neutral-400">
                  Stage 1 — flare vs. no flare
                </p>
                <ChartContainer config={stage1Config} className="mt-3 h-[160px] w-full">
                  <BarChart data={getStage1Data(prediction)} margin={{ left: 8, right: 8, top: 8 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      stroke="rgba(255,255,255,0.45)"
                      fontSize={11}
                    />
                    <YAxis
                      domain={[0, 1]}
                      tickLine={false}
                      axisLine={false}
                      stroke="rgba(255,255,255,0.45)"
                      fontSize={11}
                      width={32}
                      tickFormatter={(v) => `${Math.round(v * 100)}%`}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value, name) => (
                            <div className="flex min-w-28 items-center justify-between gap-3">
                              <span>{String(name)}</span>
                              <span className="font-mono">{asPercent(Number(value))}%</span>
                            </div>
                          )}
                        />
                      }
                    />
                    <Bar dataKey="probability" radius={4}>
                      {getStage1Data(prediction).map((entry) => (
                        <Cell key={entry.name} fill={stage1Config[entry.name].color as string} />
                      ))}
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </Panel>

              {/* Stage 2 split */}
              <Panel className="p-6">
                <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-neutral-400">
                  Stage 2 — Class Distribution
                </h3>
                <ChartContainer config={stage2Config} className="h-[220px] w-full">
                  <BarChart data={getStage2Data(prediction)} margin={{ left: 8, right: 8, top: 8 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      stroke="rgba(255,255,255,0.45)"
                      fontSize={11}
                    />
                    <YAxis
                      domain={[0, 1]}
                      tickLine={false}
                      axisLine={false}
                      stroke="rgba(255,255,255,0.45)"
                      fontSize={11}
                      width={32}
                      tickFormatter={(v) => `${Math.round(v * 100)}%`}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value, name) => (
                            <div className="flex min-w-28 items-center justify-between gap-3">
                              <span>{String(name)}-class</span>
                              <span className="font-mono">{asPercent(Number(value))}%</span>
                            </div>
                          )}
                        />
                      }
                    />
                    <Bar dataKey="probability" radius={4}>
                      {getStage2Data(prediction).map((entry) => (
                        <Cell key={entry.name} fill={stage2Config[entry.name].color as string} />
                      ))}
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </Panel>
            </div>

            {/* Forecast by Horizon only (Trend chart removed) */}
            <div className="mt-5">
              <Panel className="p-6">
                <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-neutral-400">
                  Forecast By Horizon
                </h3>
                <ChartContainer config={forecastConfig} className="h-[260px] w-full">
                  <BarChart data={getForecastData(prediction)} margin={{ left: 8, right: 8, top: 8 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                    <XAxis
                      dataKey="horizon"
                      tickLine={false}
                      axisLine={false}
                      stroke="rgba(255,255,255,0.45)"
                      fontSize={11}
                    />
                    <YAxis
                      domain={[0, 1]}
                      tickLine={false}
                      axisLine={false}
                      stroke="rgba(255,255,255,0.45)"
                      fontSize={11}
                      width={32}
                      tickFormatter={(v) => `${Math.round(v * 100)}%`}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="any" fill="var(--color-any)" radius={4} />
                    <Bar dataKey="c_or_above" fill="var(--color-c_or_above)" radius={4} />
                    <Bar dataKey="m_or_above" fill="var(--color-m_or_above)" radius={4} />
                  </BarChart>
                </ChartContainer>
              </Panel>
            </div>

            {/* Download section */}
            <div className="mt-5">
              <Panel className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Download className="h-5 w-5 text-neutral-400" />
                    <div>
                      <p className="text-sm font-semibold text-white">Export Prediction Data</p>
                      <p className="text-xs text-neutral-500">
                        Download the full nowcast &amp; forecast results
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 border-white/10 bg-white/5 text-neutral-200 hover:bg-white/10 hover:text-white"
                      onClick={() => downloadJSON(prediction, date, time, condition)}
                    >
                      <FileJson className="h-4 w-4 text-emerald-400" />
                      Download JSON
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 border-white/10 bg-white/5 text-neutral-200 hover:bg-white/10 hover:text-white"
                      onClick={() => downloadPDF(prediction, date, time, condition)}
                    >
                      <FileText className="h-4 w-4 text-blue-400" />
                      Download PDF
                    </Button>
                  </div>
                </div>
              </Panel>
            </div>
          </>
        ) : null}
      </motion.div>
    </section>
  );
}