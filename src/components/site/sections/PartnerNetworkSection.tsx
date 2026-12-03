"use client";

import { useEffect, useMemo, useState } from "react";
import { useLang } from "@/lib/i18n";
import {
  getPublicSiteSettings,
  SITE_SETTINGS_CHANGED_EVENT,
} from "@/lib/share-project-api";
import { useLandingSectionColors } from "@/lib/use-landing-colors";

function buildMarqueeTrack(items: string[]): string[] {
  if (items.length === 0) return [];
  let base = [...items];
  while (base.length < 8) {
    base = [...base, ...items];
  }
  return [...base, ...base];
}

export function PartnerNetworkSection() {
  const { t } = useLang();
  const sectionColors = useLandingSectionColors();
  const [logos, setLogos] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    const load = (force = false) => {
      void getPublicSiteSettings(force)
        .then((res) => {
          if (!active) return;
          setLogos(Array.isArray(res?.partnerLogos) ? res.partnerLogos.filter(Boolean) : []);
        })
        .catch(() => {
          if (active) setLogos([]);
        });
    };
    load(false);
    const onSettingsChanged = () => load(true);
    window.addEventListener(SITE_SETTINGS_CHANGED_EVENT, onSettingsChanged);
    return () => {
      active = false;
      window.removeEventListener(SITE_SETTINGS_CHANGED_EVENT, onSettingsChanged);
    };
  }, []);

  const { row1, row2 } = useMemo(() => {
    if (logos.length === 0) return { row1: [], row2: [] };
    if (logos.length < 4) {
      return {
        row1: buildMarqueeTrack(logos),
        row2: buildMarqueeTrack([...logos].reverse()),
      };
    }
    const mid = Math.ceil(logos.length / 2);
    return {
      row1: buildMarqueeTrack(logos.slice(0, mid)),
      row2: buildMarqueeTrack(logos.slice(mid)),
    };
  }, [logos]);

  if (logos.length === 0) return null;

  return (
    <section className="relative bg-white py-5 sm:py-8">
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div
          className="rounded-3xl border border-slate-100 px-5 py-8 sm:px-8 sm:py-10"
          style={{ backgroundColor: sectionColors.partnerNetwork }}
        >
        <div className="text-center">
          <p className="text-xs font-bold tracking-wide text-[#184b8c]">
            {t({ bn: "অংশীদারী নেটওয়ার্ক", en: "PARTNERSHIP NETWORK" })}
          </p>
          <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            {t({ bn: "আমাদের মূল্যবান ", en: "Our Valued " })}
            <span className="text-emerald-600">
              {t({ bn: "পার্টনার নেটওয়ার্ক", en: "Partner Network" })}
            </span>
          </h2>
          <p className="mt-2.5 text-sm sm:text-base font-semibold text-emerald-700">
            {t({
              bn: "মালিকানা সদস্যগণ নিম্নলিখিত সংস্থাসমূহ থেকে বিশেষ সুবিধা লাভ করবেন:",
              en: "Members enjoy exclusive benefits from the following partner organizations:",
            })}
          </p>
        </div>

        <div className="relative mt-9 space-y-5 overflow-hidden">
          {/* Soft Left & Right Edge Fades */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 sm:w-20"
            style={{ background: `linear-gradient(to right, ${sectionColors.partnerNetwork}, transparent)` }}
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 sm:w-20"
            style={{ background: `linear-gradient(to left, ${sectionColors.partnerNetwork}, transparent)` }}
          />

          {/* Row 1 — Infinite Slide Left */}
          <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
            {row1.map((logoUrl, idx) => (
              <div
                key={`r1-${idx}`}
                className="mx-2.5 flex h-24 w-44 sm:h-28 sm:w-56 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-6 py-4 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.06)] transition hover:border-emerald-300 hover:shadow-md"
              >
                <img
                  src={logoUrl}
                  alt={`Partner ${(idx % logos.length) + 1}`}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            ))}
          </div>

          {/* Row 2 — Infinite Slide Right */}
          {row2.length > 0 && (
            <div className="flex w-max animate-marquee-reverse hover:[animation-play-state:paused]">
              {row2.map((logoUrl, idx) => (
                <div
                  key={`r2-${idx}`}
                  className="mx-2.5 flex h-24 w-44 sm:h-28 sm:w-56 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-6 py-4 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.06)] transition hover:border-emerald-300 hover:shadow-md"
                >
                  <img
                    src={logoUrl}
                    alt={`Partner ${(idx % logos.length) + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
        </div>
      </div>
    </section>
  );
}
