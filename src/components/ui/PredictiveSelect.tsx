"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export interface PredictiveOption {
  value: string;
  label: string;
}

export function PredictiveSelect({
  value,
  onChange,
  options,
  placeholder,
  allLabel,
  allowCustom = false,
  className = "",
}: {
  value: string;
  onChange: (next: string) => void;
  options: Array<string | PredictiveOption>;
  placeholder: string;
  allLabel?: string;
  allowCustom?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const normalizedOptions: PredictiveOption[] = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === "string" ? { value: opt, label: opt } : opt,
      ),
    [options],
  );

  const selectedLabel = useMemo(() => {
    if (!value || value === "all") return "";
    const found = normalizedOptions.find(
      (o) => o.value.toLowerCase() === value.toLowerCase(),
    );
    return found ? found.label : value;
  }, [value, normalizedOptions]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter(
      (o) =>
        o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q),
    );
  }, [normalizedOptions, query]);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-indigo-500" />
        <input
          type="text"
          value={open ? query : selectedLabel}
          placeholder={selectedLabel || allLabel || placeholder}
          onFocus={() => {
            setOpen(true);
            setQuery("");
          }}
          onChange={(e) => {
            const v = e.target.value;
            setQuery(v);
            if (!open) setOpen(true);
            if (allowCustom) onChange(v);
          }}
          className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-12 text-xs font-semibold text-slate-800 placeholder:text-slate-500 outline-none transition focus:border-indigo-500"
        />

        {value && value !== "all" ? (
          <button
            type="button"
            onClick={() => handleSelect(allLabel ? "all" : "")}
            aria-label="Clear selection"
            className="absolute right-7 grid h-5 w-5 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3 w-3" />
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle options"
          className="absolute right-2 grid h-6 w-6 place-items-center text-slate-400 hover:text-slate-700"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
          {allLabel && (
            <button
              type="button"
              onClick={() => handleSelect("all")}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-bold transition ${
                !value || value === "all"
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span>{allLabel}</span>
              {(!value || value === "all") && <Check className="h-3.5 w-3.5" />}
            </button>
          )}

          {filtered.length === 0 ? (
            <p className="px-3 py-2.5 text-center text-[11px] text-slate-400">
              No matching options
            </p>
          ) : (
            filtered.map((opt) => {
              const active = value.toLowerCase() === opt.value.toLowerCase();
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                    active
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
