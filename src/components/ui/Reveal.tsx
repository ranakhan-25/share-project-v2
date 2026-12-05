"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Shared slow reveal animations for the landing page.
 *
 * Timing (user-corrected, max 2s — nothing is 3s):
 * - Section reveals: 2s (fade + slide-up)
 * - Small elements / cards: 1s
 * - Hero / large images: 2s
 * - Stagger between grouped items: 0.2s
 * - viewport once: false — every element replays each time it
 *   re-enters the viewport.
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

function offsets(variant: RevealVariant): {
  x: number;
  y: number;
  scale: number;
  rotate: number;
} {
  switch (variant) {
    case "left":
      return { x: -48, y: 0, scale: 1, rotate: 0 };
    case "right":
      return { x: 48, y: 0, scale: 1, rotate: 0 };
    case "down":
      return { x: 0, y: -40, scale: 1, rotate: 0 };
    case "zoom":
      return { x: 0, y: 24, scale: 0.94, rotate: 0 };
    case "fade":
      return { x: 0, y: 0, scale: 1, rotate: 0 };
    case "flip":
      return { x: 0, y: 24, scale: 0.96, rotate: -2 };
    case "up":
    default:
      return { x: 0, y: 40, scale: 1, rotate: 0 };
  }
}

export function Reveal({
  children,
  delay = 0,
  y,
  x,
  duration = 2,
  variant = "up",
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  /** Section reveals 2s, small elements/cards 1s. Never above 2s. */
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
      initial={{ opacity: 0, x: x ?? o.x, y: y ?? o.y, scale: o.scale, rotate: o.rotate }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
      viewport={{ once: false, amount: 0.25, margin: "-60px" }}
      transition={{ duration: Math.min(duration, 2), delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Stagger container: children wrapped in <RevealItem> arrive 0.2s apart. */
export function RevealGroup({
  children,
  className,
  stagger = 0.2,
  delayChildren = 0.1,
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
      viewport={{ once: false, amount: 0.2, margin: "-60px" }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren } },
      }}
    >
      {children}
    </motion.div>
  );
}

/** One item inside a <RevealGroup>: 1s, fade + slide-up. */
export function RevealItem({
  children,
  className,
  variant = "up",
  duration = 1,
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
          transition: { duration: Math.min(duration, 2), ease: EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/** Card that reveals in 1s and lifts on hover / presses on tap. */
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
      viewport={{ once: false, amount: 0.25, margin: "-60px" }}
      transition={{ duration: 1, delay, ease: EASE }}
      whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.6, ease: EASE } }}
      whileTap={{ scale: 0.97, transition: { duration: 0.4 } }}
    >
      {children}
    </motion.div>
  );
}

/** Inline wrapper for links/buttons: gentle hover lift + tap press. */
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
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.25, margin: "-60px" }}
      transition={{ duration: 1, delay, ease: EASE }}
      whileHover={{ scale: 1.04, transition: { duration: 0.6, ease: EASE } }}
      whileTap={{ scale: 0.96, transition: { duration: 0.4 } }}
    >
      {children}
    </motion.div>
  );
}
