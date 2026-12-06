"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { BadgeCheck, FolderKanban, Users } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Reveal, MotionCard } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import {
  SITE_SETTINGS_CHANGED_EVENT,
  getPublicProjects,
  getPublicSiteSettings,
  getPublicStats,
  getPublicTopOrganizations,
} from "@/lib/share-project-api";

// Trusted section for মালিকানা (Malikana) — project-agnostic, NOT a
// BBL-only / real-estate-only section. It works for ANY project type
// (business, organisation, property, service), so no real-estate-only
// wording is used anywhere here.
//
// Left image: admin-managed via the `trusted_developer_image` site
// setting (Admin Settings -> "ট্রাস্টেড ডেভেলপার ছবি"). When no admin
// image is set the fallback below is used — no new image URL invented.
// NOTE: no file named "building" exists in GitHub public/ or
// public/image/, so the fallback is the site's default image
// "/image/images1.jpg" (onError "/image/image1.webp").
// The ownership certificate is a styled CSS card, not an image file;
// it is project-agnostic (share ownership, verified) — it names no
// specific property or developer.
//
// Stats are REAL live data only (same public APIs as
// PlatformStatsSection); while loading the cards show "—", never a
// fake number. Removed claims with no real source: "30+ years",
// "300+ completed projects", "1000+ happy families" and
// "Trusted Industry Leader".
// - লাইভ প্রজেক্ট: getPublicStats().liveProjects
// - মোট শেয়ার: sum of totalShares across published projects
//   (getPublicProjects, page 1, limit 100)
// - সক্রিয় শেয়ারহোল্ডার: getPublicStats().activeShareholders
// - অর্গানাইজেশন: getPublicTopOrganizations().length — organisations
//   with at least one published project (endpoint caps at 24)
const FALLBACK_IMAGE = "/image/images1.jpg";
const FALLBACK_IMAGE_ON_ERROR = "/image/image1.webp";

export function TrustedDeveloperSection() {
  const { t } = useLang();
  const [trustedImage, setTrustedImage] = useState<string>(FALLBACK_IMAGE);
  const [loaded, setLoaded] = useState(false);
  const [stats, setStats] = useState({
    liveProjects: 0,
    totalShares: 0,
    activeShareholders: 0,
    organizations: 0,
  });

  useEffect(() => {
    let active = true;
    const loadImage = (force = false) => {
      void getPublicSiteSettings(force)
        .then((res) => {
          if (!active) return;
          setTrustedImage(
            typeof res?.trustedDeveloperImage === "string" &&
              res.trustedDeveloperImage.trim()
              ? res.trustedDeveloperImage
              : FALLBACK_IMAGE,
          );
        })
        .catch(() => {});
    };
    loadImage(false);
    const onChanged = () => loadImage(true);
    window.addEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    return () => {
      active = false;
      window.removeEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    };
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.all([
      getPublicStats().catch(() => null),
      getPublicProjects(1, 100).catch(() => null),
      getPublicTopOrganizations().catch(() => []),
    ]).then(([publicStats, projPayload, orgRows]) => {
      if (!active) return;
      const inner =
        (projPayload as any)?.data?.data
          ? (projPayload as any).data
          : (projPayload as any)?.data || projPayload || {};
      const rows = Array.isArray(inner?.rows)
        ? inner.rows
        : Array.isArray(inner?.data)
          ? inner.data
          : Array.isArray(inner)
            ? inner
            : [];
      const totalShares = rows.reduce(
        (sum: number, p: any) => sum + Number(p?.totalShares || 0),
        0,
      );
      setStats({
        liveProjects: Number((publicStats as any)?.liveProjects || 0),
        totalShares,
        activeShareholders: Number(
          (publicStats as any)?.activeShareholders || 0,
        ),
        organizations: Array.isArray(orgRows) ? orgRows.length : 0,
      });
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
        {/* Left: tall project photo with overlapping certificate card */}
        <Reveal variant="zoom" duration={2} className="relative min-h-[440px] w-full overflow-hidden bg-slate-100 sm:min-h-[560px] lg:min-h-[640px]">
          <Image
            src={trustedImage}
            alt={t({
              bn: "মালিকানার প্রজেক্ট",
              en: "A Malikana project",
            })}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-top"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE_ON_ERROR;
            }}
          />
          {/* Share Ownership Certificate — styled card, project-agnostic */}
          <Reveal variant="flip" duration={1} delay={0.4} className="absolute bottom-6 left-4 w-[190px] -rotate-2 bg-white p-4 shadow-xl ring-1 ring-emerald-700/30 sm:left-8 sm:w-[220px] sm:p-5">
            <p className="text-center text-[11px] font-extrabold uppercase tracking-[0.18em] text-emerald-800">
              {t({
                bn: "শেয়ার মালিকানা সনদ",
                en: "Share Ownership",
              })}
            </p>
            <p className="mt-0.5 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-700">
              {t({ bn: "সার্টিফিকেট", en: "Certificate" })}
            </p>
            <div className="mt-3 border-t border-emerald-700/20 pt-3 text-[11px] leading-relaxed text-slate-600">
              <p className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-500">
                  {t({ bn: "মালিকানার ধরন", en: "Ownership Type" })}
                </span>
                <span className="font-bold text-slate-800">
                  {t({ bn: "শেয়ার মালিকানা", en: "Share Ownership" })}
                </span>
              </p>
              <p className="mt-2 flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-500">
                  {t({ bn: "অবস্থা", en: "Status" })}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {t({ bn: "যাচাইকৃত", en: "Verified" })}
                </span>
              </p>
            </div>
            <div className="mt-3 flex justify-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-700 text-white ring-4 ring-emerald-700/20">
                <BadgeCheck className="h-5 w-5" />
              </span>
            </div>
          </Reveal>
        </Reveal>

        {/* Right: Malikana intro + two trust cards with real live stats */}
        <div className="flex flex-col gap-6">
          <Reveal variant="up" duration={2} delay={0.2} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
              {/* Malikana brand mark */}
              <div className="shrink-0 text-center sm:text-left">
                <p className="text-2xl font-extrabold leading-none tracking-tight text-emerald-700">
                  {t({ bn: "মালিকানা", en: "Malikana" })}
                </p>
                <p className="mt-1 text-sm font-bold leading-tight text-emerald-700">
                  Malikana
                </p>
              </div>
              <h2 className="text-xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-[1.35rem]">
                {t({
                  bn: "যেকোনো প্রজেক্টে স্বচ্ছ ও নিরাপদ শেয়ার মালিকানা।",
                  en: "Transparent, secure share ownership — in any project.",
                })}
              </h2>
            </div>
            <p className="mt-5 leading-relaxed text-slate-600">
              {t({
                bn: "মালিকানা যেকোনো ধরনের প্রজেক্টে — ব্যবসা, প্রতিষ্ঠান, সম্পত্তি কিংবা সেবা — শেয়ার আকারে মালিক হওয়ার সুযোগ দেয়। প্রতিটি প্রজেক্ট যাচাই করা হয়, আর আপনার মালিকানা থাকে স্বচ্ছ ও নিরাপদ।",
                en: "Malikana lets you own a share in any kind of project — a business, an organisation, a property or a service. Every project is verified, and your ownership stays transparent and secure.",
              })}
            </p>
          </Reveal>

          <div className="grid flex-1 grid-cols-1 gap-6 sm:grid-cols-2">
            <MotionCard variant="left" delay={0.2} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <FolderKanban className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-extrabold tracking-tight text-slate-900">
                  {t({ bn: "মালিকানা প্ল্যাটফর্ম", en: "Malikana Platform" })}
                </h3>
              </div>
              <p className="mt-4 leading-relaxed text-slate-600">
                {t({
                  bn: "একই প্ল্যাটফর্মে সব ধরনের প্রজেক্টে শেয়ার মালিকানার সুযোগ।",
                  en: "Share ownership in every kind of project, on one platform.",
                })}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
                <div>
                  <p className="text-xl font-extrabold text-emerald-600">
                    {loaded ? <CountUp to={stats.liveProjects} duration={0.7} /> : "—"}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {t({ bn: "লাইভ প্রজেক্ট", en: "Live Projects" })}
                  </p>
                </div>
                <div>
                  <p className="text-xl font-extrabold text-emerald-600">
                    {loaded ? <CountUp to={stats.totalShares} duration={0.7} /> : "—"}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {t({ bn: "মোট শেয়ার", en: "Total Shares" })}
                  </p>
                </div>
              </div>
            </MotionCard>

            <MotionCard variant="right" delay={0.4} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Users className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-extrabold tracking-tight text-slate-900">
                  {t({ bn: "আস্থার ওপর গড়া", en: "Built on Trust" })}
                </h3>
              </div>
              <p className="mt-4 leading-relaxed text-slate-600">
                {t({
                  bn: "যাচাই করা প্রজেক্ট আর স্বচ্ছ প্রক্রিয়ায় গড়ে ওঠা আস্থা।",
                  en: "Trust built on verified projects and a transparent process.",
                })}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
                <div>
                  <p className="text-xl font-extrabold text-emerald-600">
                    {loaded ? <CountUp to={stats.activeShareholders} duration={0.7} /> : "—"}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {t({ bn: "সক্রিয় শেয়ারহোল্ডার", en: "Active Shareholders" })}
                  </p>
                </div>
                <div>
                  <p className="text-xl font-extrabold text-emerald-600">
                    {loaded ? <CountUp to={stats.organizations} duration={0.7} /> : "—"}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {t({ bn: "অর্গানাইজেশন", en: "Organizations" })}
                  </p>
                </div>
              </div>
            </MotionCard>
          </div>
        </div>
      </div>
    </section>
  );
}
