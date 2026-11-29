"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function TopScrollContainer({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const topRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const syncingRef = useRef<"top" | "body" | null>(null);
  const [contentWidth, setContentWidth] = useState(0);
  const [showTopBar, setShowTopBar] = useState(false);

  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;

    const measure = () => {
      const sw = body.scrollWidth;
      const cw = body.clientWidth;
      setContentWidth(sw);
      setShowTopBar(sw > cw + 2);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(body);
    if (body.firstElementChild) {
      ro.observe(body.firstElementChild);
    }
    const mo = new MutationObserver(measure);
    mo.observe(body, { childList: true, subtree: true });

    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const handleTopScroll = () => {
    if (syncingRef.current === "body") {
      syncingRef.current = null;
      return;
    }
    if (topRef.current && bodyRef.current) {
      syncingRef.current = "top";
      bodyRef.current.scrollLeft = topRef.current.scrollLeft;
    }
  };

  const handleBodyScroll = () => {
    if (syncingRef.current === "top") {
      syncingRef.current = null;
      return;
    }
    if (topRef.current && bodyRef.current) {
      syncingRef.current = "body";
      topRef.current.scrollLeft = bodyRef.current.scrollLeft;
    }
  };

  return (
    <div className="w-full">
      {showTopBar && (
        <div
          ref={topRef}
          onScroll={handleTopScroll}
          className="top-x-scrollbar overflow-x-auto overflow-y-hidden border-b border-slate-200/80 bg-slate-50/80"
        >
          <div style={{ width: contentWidth, height: 1 }} />
        </div>
      )}
      <div
        ref={bodyRef}
        onScroll={handleBodyScroll}
        className={`hide-bottom-x-scrollbar overflow-x-auto ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
