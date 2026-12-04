"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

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

  useEffect(() => {
    if (list.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % list.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [list.length]);

  if (list.length <= 1) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={list[0]}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        onError={(e) => {
          e.currentTarget.src = fallback;
        }}
      />
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <AnimatePresence mode="sync" initial={false}>
        <motion.img
          key={`${index}-${list[index]}`}
          src={list[index]}
          alt={alt}
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "-100%" }}
          transition={{ duration: 0.55, ease: "easeInOut" }}
          onError={(e) => {
            e.currentTarget.src = fallback;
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
