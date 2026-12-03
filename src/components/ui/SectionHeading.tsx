"use client";

import type { Bi } from "@/lib/i18n";
import { useLang } from "@/lib/i18n";
import { Reveal } from "./Reveal";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  dark = false,
  singleLine = false,
}: {
  eyebrow: Bi;
  title: Bi;
  subtitle?: Bi;
  align?: "center" | "left";
  dark?: boolean;
  singleLine?: boolean;
}) {
  const { t } = useLang();
  const titleText = t(title).trim();
  const words = titleText.split(/\s+/);
  const splitAt = words.length > 1 ? Math.ceil(words.length / 2) : 1;
  const firstPart = words.slice(0, splitAt).join(" ");
  const secondPart = words.slice(splitAt).join(" ");
  return (
    <Reveal
      className={`${singleLine || align === "left" ? "max-w-none min-w-0 flex-1" : "max-w-4xl"} ${
        align === "center" ? "mx-auto text-center" : ""
      }`}
    >
      {/* <span
        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] ${
          dark
            ? "bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/25"
            : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        {t(eyebrow)}
      </span> */}
      <h2
        className={`mt-5 font-bold leading-[1.2] tracking-tight ${
          singleLine || align === "left"
            ? "text-2xl sm:text-3xl lg:text-[34px] xl:text-[38px] lg:whitespace-nowrap"
            : "text-3xl sm:text-4xl lg:text-[44px]"
        } ${dark ? "text-white" : "text-slate-900"}`}
      >
        <span>{firstPart}</span>
        {secondPart ? (
          <span className={dark ? " text-emerald-400" : " text-emerald-600"}> {secondPart}</span>
        ) : null}
      </h2>
      {subtitle && (
        <p className={`mt-4 text-base leading-relaxed sm:text-lg ${dark ? "text-white/60" : "text-slate-600"}`}>
          {t(subtitle)}
        </p>
      )}
    </Reveal>
  );
}
