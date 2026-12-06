"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Building2, Coins, FolderKanban, LayoutGrid } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import {
  getPublicCategories,
  getPublicProjects,
  getPublicStats,
  getPublicTopOrganizations,
} from "@/lib/share-project-api";

/**
 * Platform stats strip, shown right after the Business Categories
 * section on the landing page — same soft-card style as the
 * screenshot (icon circle on the left, small label above a big
 * Bengali-digit number), 4 across on desktop, 2 across on tablet
 * and on mobile (2x2 grid). All four numbers are REAL data from public APIs:
 * - লাইভ প্রজেক্ট: getPublicStats().liveProjects (published projects)
 * - মোট শেয়ার: sum of totalShares across published projects
 *   (getPublicProjects, page 1, limit 100)
 * - অর্গানাইজেশন: getPublicTopOrganizations().length — organisations
 *   with at least one published project (endpoint caps at 24)
 * - ক্যাটাগরি: getPublicCategories().length
 * Nothing here is hardcoded: while the data loads the cards show "—".
 *
 * Clicking a card takes the user to the matching existing view
 * (no new routes; this click behaviour did not exist before):
 * - লাইভ প্রজেক্ট -> /projects (that page only ever lists
 *   published / live projects — there is no status filter param)
 * - মোট শেয়ার -> /projects (project cards show total / sold
 *   shares and price per share; /shares is a login redirect, so
 *   it is deliberately NOT used here)
 * - অর্গানাইজেশন -> /organizations (existing organisations list)
 * - ক্যাটাগরি -> /projects/categories (existing categories list;
 *   each category links to its /projects/category/<name> view)
 *
 * Animation (same smooth scroll feel as the rest of the landing
 * page): each card slides in from alternating sides (left / right,
 * x ±14), the icon uses a tiny zoom (scale 0.98) and the label +
 * number rise gently (up, y 14) with a 0.08s stagger.
 */

const CARD_STYLES = [
  {
    card: "bg-emerald-50/80 border-emerald-100",
    icon: "bg-emerald-100 text-emerald-600",
  },
  {
    card: "bg-sky-50/80 border-sky-100",
    icon: "bg-sky-100 text-sky-600",
  },
  {
    card: "bg-blue-50/80 border-blue-100",
    icon: "bg-blue-100 text-blue-600",
  },
  {
    card: "bg-amber-50/80 border-amber-100",
    icon: "bg-amber-100 text-amber-600",
  },
];

export function PlatformStatsSection() {
  const { t } = useLang();
  const [loaded, setLoaded] = useState(false);
  const [stats, setStats] = useState({
    liveProjects: 0,
    totalShares: 0,
    organizations: 0,
    categories: 0,
  });

  useEffect(() => {
    let active = true;
    void Promise.all([
      getPublicStats().catch(() => null),
      getPublicProjects(1, 100).catch(() => null),
      getPublicCategories().catch(() => []),
      getPublicTopOrganizations().catch(() => []),
    ]).then(([publicStats, projPayload, catRows, orgRows]) => {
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
        organizations: Array.isArray(orgRows) ? orgRows.length : 0,
        categories: Array.isArray(catRows) ? catRows.length : 0,
      });
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const items = [
    {
      icon: FolderKanban,
      value: stats.liveProjects,
      label: { bn: "লাইভ প্রজেক্ট", en: "Live projects" },
      href: "/projects",
    },
    {
      icon: Coins,
      value: stats.totalShares,
      label: { bn: "মোট শেয়ার", en: "Total shares" },
      href: "/projects",
    },
    {
      icon: Building2,
      value: stats.organizations,
      label: { bn: "অর্গানাইজেশন", en: "Organizations" },
      href: "/organizations",
    },
    {
      icon: LayoutGrid,
      value: stats.categories,
      label: { bn: "ক্যাটাগরি", en: "Categories" },
      href: "/projects/categories",
    },
  ];

  return (
    <section className="w-full py-6 sm:py-8">
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.map((item, i) => (
            <Reveal
              key={item.label.en}
              variant={i % 2 === 0 ? "left" : "right"}
              duration={0.7}
              delay={i * 0.08}
              className="h-full"
            >
              <Link
                href={item.href}
                className={`flex h-full cursor-pointer items-center gap-4 rounded-xl border px-5 py-5 shadow-sm sm:px-6 sm:py-6 ${CARD_STYLES[i].card}`}
              >
                <Reveal
                  variant="zoom"
                  duration={0.7}
                  className="shrink-0"
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-full sm:h-14 sm:w-14 ${CARD_STYLES[i].icon}`}
                  >
                    <item.icon className="h-6 w-6 sm:h-7 sm:w-7" />
                  </span>
                </Reveal>
                <Reveal variant="up" duration={0.7} delay={0.08}>
                  <p className="text-sm font-semibold text-slate-500">
                    {t(item.label)}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                    {loaded ? (
                      <CountUp to={item.value} duration={0.7} />
                    ) : (
                      "—"
                    )}
                  </p>
                </Reveal>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
