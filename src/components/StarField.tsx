"use client";

interface Star {
  id: number;
  x: string;
  y: string;
  size: string;
  opacity: string;
  delay: string;
  duration: string;
  color: string;
  shadow: string;
}

function seededRandom(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

const stars: Star[] = Array.from({ length: 130 }, (_, id) => {
  const size = seededRandom(id + 261) * 2.5 + 0.5;

  return {
    id,
    x: `${(seededRandom(id + 1) * 100).toFixed(5)}%`,
    y: `${(seededRandom(id + 131) * 100).toFixed(5)}%`,
    size: `${size.toFixed(5)}px`,
    opacity: (seededRandom(id + 391) * 0.7 + 0.3).toFixed(6),
    delay: `${(seededRandom(id + 521) * 5).toFixed(5)}s`,
    duration: `${(seededRandom(id + 651) * 3 + 2).toFixed(5)}s`,
    color: size > 2 ? "#ffe4b5" : "#ffffff",
    shadow:
      size > 1.8
        ? `0 0 ${(size * 2).toFixed(5)}px rgba(255,255,255,0.4)`
        : "none",
  };
});

export function StarField() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute rounded-full star-twinkle"
          style={{
            left: star.x,
            top: star.y,
            width: star.size,
            height: star.size,
            backgroundColor: star.color,
            opacity: star.opacity,
            animationDelay: star.delay,
            animationDuration: star.duration,
            boxShadow: star.shadow,
          }}
        />
      ))}
    </div>
  );
}
