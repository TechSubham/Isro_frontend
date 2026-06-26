const API_BASE_URL =
  process.env.NEXT_PUBLIC_MODEL_API_URL ?? "http://127.0.0.1:8000";

export type SolarWindow = {
  soft: number[];
  hard: number[];
  mask: number[];
};

export type SolarPrediction = {
  nowcast: {
    class_index: number;
    class_name: string;
    flare_probability: number;
    threshold: number;
    stage1: {
      none: number;
      flare: number;
    };
    stage2: {
      B: number;
      C: number;
      M: number;
      X: number;
    };
  };
  forecast: {
    "15m"?: ForecastHorizon;
    "30m"?: ForecastHorizon;
    "60m"?: ForecastHorizon;
  };
};

export type ForecastHorizon = {
  horizon_minutes: number;
  any: number;
  c_or_above: number;
  m_or_above: number;
};

export function createDemoWindow(): SolarWindow {
  const points = Array.from({ length: 60 }, (_, index) => {
    const phase = index / 59;
    const rise = Math.pow(phase, 1.7);
    const pulse = Math.sin(phase * Math.PI * 4) * 0.04;
    const soft = 0.08 + rise * 0.65 + pulse;
    const hard = 0.05 + rise * 0.5 + Math.max(0, pulse * 1.4);

    return {
      soft: Number(soft.toFixed(6)),
      hard: Number(hard.toFixed(6)),
      mask: 1,
    };
  });

  return {
    soft: points.map((point) => point.soft),
    hard: points.map((point) => point.hard),
    mask: points.map((point) => point.mask),
  };
}

export async function getSolarPrediction(
  window: SolarWindow,
): Promise<SolarPrediction> {
  const response = await fetch(`${API_BASE_URL}/api/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(window),
  });

  if (!response.ok) {
    throw new Error(`Model API request failed with ${response.status}`);
  }

  return response.json();
}
