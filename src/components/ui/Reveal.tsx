"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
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
 * - `prefers-reduced-motion` users get the content with no motion.
 *
 * SCROLL-ONLY GATE (user request 2026-12-06): nothing animates on
 * page load. Every reveal stays in its hidden initial state until
 * the user actually scrolls (scroll / wheel / touchmove, or the page
 * was loaded already scrolled). Only then may an element animate in
 * when it comes into view.
 *
 * NO-STUTTER FIX (user report 2026-12-06 — animations arrived
 * "থেমে থেমে", stopping and starting): the cause was in this file.
 * Every reveal used `whileInView` with
 * `viewport={{ once: false, amount: 0.2, margin: "-40px" }}` — so
 * each of the ~100 animated elements owned its own
 * IntersectionObserver, and while the user scrolled an element kept
 * crossing that low 20% threshold (shrunk further by the -40px
 * margin) and restarting its 0.7s animation mid-scroll. The landing
 * page also nests reveals three deep (page.tsx wraps a whole section
 * in <Reveal>, the section wraps its title/cards in <Reveal> again,
 * and inner cards use direct motion.div whileInView), so one scroll
 * step restarted three animations at slightly different times.
 * Fixed with hysteresis instead of a raw whileInView toggle:
 * - an element animates in once it is 25% visible AND the scroll
 *   gate is open, then runs its 0.7s motion to completion;
 * - it only resets to hidden when it has left the viewport
 *   COMPLETELY (0% visible), so normal scrolling can no longer
 *   flick it in and out of the threshold and restart it mid-scroll;
 * - scrolling back to it replays it once, cleanly, from the start.
 * Direct motion.div whileInView usages in the landing sections were
 * also switched from `once: false` to `once: true` for the same
 * reason — they animate once, smoothly, and never restart.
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
/** How much of an element must be visible before it may animate in. */
const ENTER_AMOUNT = 0.25;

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

/**
 * Scroll gate, shared by every reveal on the page (one listener,
 * not one per element). Closed on load; opens on the first real
 * scroll gesture, or immediately if the page was loaded already
 * scrolled (refresh mid-page / anchor link).
 */
let gateOpen =
  typeof window !== "undefined" && window.scrollY > 0;
const gateListeners = new Set<() => void>();
let gateListening = false;

function openGate() {
  if (gateOpen) return;
  gateOpen = true;
  gateListeners.forEach((fn) => fn());
}

function ensureGateListener() {
  if (gateListening || typeof window === "undefined") return;
  gateListening = true;
  const onFirstScroll = () => openGate();
  window.addEventListener("scroll", onFirstScroll, { passive: true });
  window.addEventListener("wheel", onFirstScroll, { passive: true });
  window.addEventListener("touchmove", onFirstScroll, { passive: true });
  if (window.scrollY > 0) openGate();
}

export function useScrollGate(): boolean {
  const [open, setOpen] = useState(gateOpen);
  useEffect(() => {
    ensureGateListener();
    if (gateOpen) {
      setOpen(true);
      return;
    }
    const fn = () => setOpen(true);
    gateListeners.add(fn);
    return () => {
      gateListeners.delete(fn);
    };
  }, []);
  return open;
}

/**
 * Scroll-gated reveal state with hysteresis (the no-stutter fix).
 * Returns a ref to attach to the element and `shown`, which turns
 * true only after the scroll gate opened AND the element is at
 * least 25% in view — and turns false again only when the element
 * is completely out of view. A normal scroll can therefore never
 * restart the animation halfway through; it runs once per entry,
 * smoothly, to completion.
 */
function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const gateOpenNow = useScrollGate();
  const entered = useInView(ref, { amount: ENTER_AMOUNT, margin: "0px" });
  const anyVisible = useInView(ref, { amount: 0, margin: "0px" });
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (gateOpenNow && entered) setShown(true);
  }, [gateOpenNow, entered]);

  useEffect(() => {
    if (!anyVisible) setShown(false);
  }, [anyVisible]);

  return { ref, shown };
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
  const { ref, shown } = useScrollReveal<HTMLDivElement>();
  if (reduce) return <div className={className}>{children}</div>;
  const o = offsets(variant);
  const hidden = {
    opacity: 0,
    x: clampOffset(x, o.x),
    y: clampOffset(y, o.y),
    scale: o.scale,
    rotate: o.rotate,
  };
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={hidden}
      animate={shown ? { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 } : hidden}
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
  const { ref, shown } = useScrollReveal<HTMLDivElement>();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={shown ? "show" : "hidden"}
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
  const { ref, shown } = useScrollReveal<HTMLDivElement>();
  if (reduce) return <div className={className}>{children}</div>;
  const o = offsets(variant);
  const hidden = { opacity: 0, x: o.x, y: o.y, scale: o.scale };
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={hidden}
      animate={shown ? { opacity: 1, x: 0, y: 0, scale: 1 } : hidden}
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
  const { ref, shown } = useScrollReveal<HTMLDivElement>();
  if (reduce) return <div className={className}>{children}</div>;
  const hidden = { opacity: 0, y: 14 };
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={hidden}
      animate={shown ? { opacity: 1, y: 0 } : hidden}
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
