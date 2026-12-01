"use client";

import { useEffect, useState, type ReactNode } from "react";

export type Rgb = [number, number, number];

const FALLBACK_PALETTES: Rgb[] = [
  [16, 120, 95],   // deep emerald
  [24, 75, 140],   // royal navy
  [79, 70, 229],   // indigo
  [2, 132, 199],   // sky blue
  [180, 83, 9],    // warm amber
  [190, 24, 93],   // rose
];

function hashSeed(seed: string | number): number {
  const str = String(seed ?? "0");
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function useImageDominantColor(
  imageUrl?: string | null,
  seed: string | number = 0,
): Rgb {
  const idx = hashSeed(seed || imageUrl || 0) % FALLBACK_PALETTES.length;
  const fallback = FALLBACK_PALETTES[idx];
  const [rgb, setRgb] = useState<Rgb>(fallback);

  useEffect(() => {
    setRgb(fallback);
    if (!imageUrl) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 16, 16);
        const { data } = ctx.getImageData(0, 0, 16, 16);
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 120) continue;
          if (r > 235 && g > 235 && b > 235) continue;
          if (r < 18 && g < 18 && b < 18) continue;
          rSum += r;
          gSum += g;
          bSum += b;
          count++;
        }
        if (count > 0) {
          setRgb([
            Math.round(rSum / count),
            Math.round(gSum / count),
            Math.round(bSum / count),
          ]);
        }
      } catch {
        // Cross-origin image without CORS header: keep deterministic fallback palette
      }
    };
    img.src = imageUrl;
    return () => {
      cancelled = true;
    };
  }, [imageUrl, idx]);

  return rgb;
}

export function ImageTintedCard({
  imageUrl,
  seed,
  className = "",
  children,
}: {
  imageUrl?: string | null;
  seed?: string | number;
  className?: string;
  children: ReactNode;
}) {
  const [r, g, b] = useImageDominantColor(imageUrl, seed ?? imageUrl ?? 0);

  return (
    <div
      style={{
        background: `linear-gradient(155deg, rgba(${r},${g},${b},0.14) 0%, rgba(255,255,255,0.96) 55%, rgba(${r},${g},${b},0.08) 100%)`,
        borderColor: `rgba(${r},${g},${b},0.30)`,
      }}
      className={className}
    >
      {children}
    </div>
  );
}
