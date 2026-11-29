"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface ActionMenuItem {
  label: string;
  onClick?: () => void;
  href?: string;
  tone?: "default" | "emerald" | "amber" | "rose" | "indigo";
  disabled?: boolean;
}

const toneClasses: Record<NonNullable<ActionMenuItem["tone"]>, string> = {
  default: "text-slate-700 hover:bg-slate-50",
  emerald: "text-emerald-700 hover:bg-emerald-50",
  amber: "text-amber-700 hover:bg-amber-50",
  rose: "text-rose-700 hover:bg-rose-50",
  indigo: "text-indigo-700 hover:bg-indigo-50",
};

export function ActionDropdown({
  items,
  label = "Actions",
  disabled = false,
}: {
  items: ActionMenuItem[];
  label?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        btnRef.current &&
        !btnRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleScroll = () => setOpen(false);
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [open]);

  const toggle = () => {
    if (disabled) return;
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const menuWidth = 176;
      const left = Math.max(12, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12));
      const spaceBelow = window.innerHeight - rect.bottom;
      const top = spaceBelow < 180 ? Math.max(12, rect.top - 160) : rect.bottom + 6;
      setCoords({ top, left });
    }
    setOpen((prev) => !prev);
  };

  if (!items.length) return null;

  return (
    <div className="inline-block text-left">
      <button
        ref={btnRef}
        type="button"
        disabled={disabled}
        onClick={toggle}
        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:opacity-50"
      >
        <span>{label}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          ref={menuRef}
          style={{ top: coords.top, left: coords.left }}
          className="fixed z-50 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          {items.map((item, idx) => {
            const cls = `flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
              toneClasses[item.tone || "default"]
            } ${item.disabled ? "opacity-40 cursor-not-allowed" : ""}`;

            if (item.href) {
              return (
                <Link
                  key={`${item.label}-${idx}`}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cls}
                >
                  {item.label}
                </Link>
              );
            }

            return (
              <button
                key={`${item.label}-${idx}`}
                type="button"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onClick?.();
                }}
                className={cls}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
