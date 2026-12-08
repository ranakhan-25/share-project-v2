"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const globalLoadedCardImages = new Set<string>();
const globalFailedCardImages = new Set<string>();

export function ProjectCardImageSlider({
  images,
  alt,
  fallback,
}: {
  images: string[];
  alt: string;
  fallback: string;
}) {
  const list = images.length > 0 ? images : [fallback];
  const [index, setIndex] = useState(0);
  const [, setTick] = useState(0);

  // Preload only the next slide in background to avoid flooding simultaneous requests
  useEffect(() => {
    if (list.length <= 1) return;
    const nextSrc = list[(index + 1) % list.length];
    if (!nextSrc || globalLoadedCardImages.has(nextSrc) || globalFailedCardImages.has(nextSrc)) {
      return;
    }
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => globalLoadedCardImages.add(nextSrc);
    img.onerror = () => globalFailedCardImages.add(nextSrc);
    img.src = nextSrc;
  }, [index, list]);

  useEffect(() => {
    if (list.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % list.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [list.length]);

  const currentRaw = list[index] || fallback;
  const currentSrc = globalFailedCardImages.has(currentRaw) ? fallback : currentRaw;

  if (list.length <= 1) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentSrc}
          alt={alt}
          loading="eager"
          decoding="async"
          onLoad={() => {
            globalLoadedCardImages.add(currentSrc);
          }}
          onError={() => {
            globalFailedCardImages.add(currentRaw);
            setTick((v) => v + 1);
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-100">
      <AnimatePresence mode="sync" initial={false}>
        <motion.img
          key={`${index}-${currentSrc}`}
          src={currentSrc}
          alt={alt}
          loading="eager"
          decoding="async"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "-100%" }}
          transition={{ duration: 0.55, ease: "easeInOut" }}
          onLoad={() => {
            globalLoadedCardImages.add(currentSrc);
          }}
          onError={() => {
            globalFailedCardImages.add(currentRaw);
            setTick((v) => v + 1);
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>
      <div className="pointer-events-none absolute bottom-2 left-2.5 z-10 flex items-center gap-1">
        {list.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? "w-3.5 bg-white shadow-xs" : "w-1.5 bg-white/55"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
