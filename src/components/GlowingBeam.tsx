"use client";

export function GlowingBeam() {
  return (
    <div className="absolute inset-0 z-[1] pointer-events-none overflow-hidden" aria-hidden="true">
      {/* Central vertical beam */}
      <div
        className="absolute left-1/2 -translate-x-1/2 beam-flow"
        style={{
          top: "10%",
          width: "2px",
          height: "80%",
          background:
            "linear-gradient(180deg, transparent 0%, rgba(255,180,0,0.6) 15%, rgba(255,255,255,0.8) 30%, rgba(255,140,0,0.5) 45%, transparent 60%, rgba(255,100,0,0.3) 75%, rgba(255,180,0,0.5) 90%, transparent 100%)",
          backgroundSize: "100% 200%",
        }}
      />

      {/* Wide soft glow behind beam */}
      <div
        className="absolute left-1/2 -translate-x-1/2 beam-flow"
        style={{
          top: "8%",
          width: "80px",
          height: "84%",
          background:
            "linear-gradient(180deg, transparent 0%, rgba(255,150,0,0.05) 20%, rgba(255,120,0,0.08) 40%, transparent 60%, rgba(255,100,0,0.04) 80%, transparent 100%)",
          backgroundSize: "100% 200%",
          filter: "blur(20px)",
        }}
      />
    </div>
  );
}
