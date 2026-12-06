"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Shared SMOOTH SCROLL-reveal animations for the landing page.
 *
 * Feel (user-corrected 2026-12-06 — the old 2s dramatic moves were
 * too heavy): every variant is subtle and fluid — a gentle fade plus
 * one SMALL move only, triggered by scrolling (whileInView).
 * - Titles: "up" — fade + small rise from below (y 14).
 * - Text / paragraphs: "fade" — fade only, with a slight stagger.
 * - Content / cards: "left" / "right" — fade + a very small side
 *   move (x ±14), alternating per card; images use "zoom" — fade +
 *   a tiny scale (0.98), never a big zoom.
 * - Directions also vary: "down" comes from the top (y -14).
 * - Timing: 0.7s by default, never above 0.8s; stagger 0.08-0.1s;
 *   gentle ease [0.22, 1, 0.36, 1].
 * - viewport once: false — the motion is now so small that replaying
 *   on re-entry stays smooth and fluid instead of janky.
 * - `prefers-reduced-motion` users get the content with no motion.
 */

export type RevealVariant =
  | "up"
  | "down"
  | "left"
  | "right"
  | "zoom"
  | "fade"
  | "flip";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MAX_DURATION = 0.8;
const MAX_DELAY = 0.3;
const MAX_OFFSET = 16;

function clampOffset(v: number | undefined, fallback: number): number {
  if (v === undefined) return fallback;
  return Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, v));
}

function offsets(variant: RevealVariant): {
  x: number;
  y: number;
  scale: number;
  rotate: number;
} {
  switch (variant) {
    case "left":
      return { x: -14, y: 0, scale: 1, rotate: 0 };
    case "right":
      return { x: 14, y: 0, scale: 1, rotate: 0 };
    case "down":
      return { x: 0, y: -14, scale: 1, rotate: 0 };
    case "zoom":
      return { x: 0, y: 8, scale: 0.98, rotate: 0 };
    case "fade":
      return { x: 0, y: 0, scale: 1, rotate: 0 };
    case "flip":
      return { x: 0, y: 8, scale: 0.98, rotate: 0 };
    case "up":
    default:
      return { x: 0, y: 14, scale: 1, rotate: 0 };
  }
}

export function Reveal({
  children,
  delay = 0,
  y,
  x,
  duration = 0.7,
  variant = "up",
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  /** Smooth scroll reveal, 0.7s by default. Never above 0.8s. */
  duration?: number;
  variant?: RevealVariant;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const o = offsets(variant);
  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        x: clampOffset(x, o.x),
        y: clampOffset(y, o.y),
        scale: o.scale,
        rotate: o.rotate,
      }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
      viewport={{ once: false, amount: 0.2, margin: "-40px" }}
      transition={{
        duration: Math.min(duration, MAX_DURATION),
        delay: Math.min(delay, MAX_DELAY),
        ease: EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

/** Stagger container: children wrapped in <RevealItem> arrive 0.08s apart. */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  delayChildren = 0.05,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: false, amount: 0.2, margin: "-40px" }}
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: Math.min(stagger, 0.1),
            delayChildren,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/** One item inside a <RevealGroup>: 0.7s, gentle fade + small rise. */
export function RevealItem({
  children,
  className,
  variant = "up",
  duration = 0.7,
}: {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const o = offsets(variant);
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, x: o.x, y: o.y, scale: o.scale, rotate: o.rotate },
        show: {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          rotate: 0,
          transition: { duration: Math.min(duration, MAX_DURATION), ease: EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/** Card that reveals in 0.7s and lifts very slightly on hover. */
export function MotionCard({
  children,
  className,
  delay = 0,
  variant = "zoom",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: RevealVariant;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const o = offsets(variant);
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x: o.x, y: o.y, scale: o.scale }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.2, margin: "-40px" }}
      transition={{
        duration: MAX_DURATION,
        delay: Math.min(delay, MAX_DELAY),
        ease: EASE,
      }}
      whileHover={{ y: -2, transition: { duration: 0.3, ease: EASE } }}
      whileTap={{ scale: 0.99, transition: { duration: 0.3 } }}
    >
      {children}
    </motion.div>
  );
}

/** Inline wrapper for links/buttons: gentle fade-in + tiny hover lift. */
export function MotionButton({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.2, margin: "-40px" }}
      transition={{
        duration: MAX_DURATION,
        delay: Math.min(delay, MAX_DELAY),
        ease: EASE,
      }}
      whileHover={{ y: -2, transition: { duration: 0.3, ease: EASE } }}
      whileTap={{ scale: 0.99, transition: { duration: 0.3 } }}
    >
      {children}
    </motion.div>
  );
}
