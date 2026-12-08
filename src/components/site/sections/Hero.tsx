"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Building2, ChevronDown, ChevronLeft, ChevronRight, FolderKanban, Landmark, LayoutGrid, MapPin, PieChart, Search, Tag } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { CountUp } from "@/components/ui/CountUp";
import { useLandingSectionColors } from "@/lib/use-landing-colors";
import {
  DEFAULT_LANDING_HERO_TEXT,
  getPublicCategories,
  getPublicSiteSettings,
  getPublicStats,
  getPublicTopOrganizations,
  SITE_SETTINGS_CHANGED_EVENT,
  type LandingHeroText,
  type PublicPlatformStats,
} from "@/lib/share-project-api";

const DEFAULT_HERO_IMAGE = "/image/images6.jpg";
const HERO_CYCLE_MS = 4500;

const DIVISIONS = [
  "Dhaka",
  "Barishal",
  "Khulna",
  "Sylhet",
  "Chattogram",
  "Rajshahi",
  "Rangpur",
  "Mymensingh",
];

export function Hero() {
  const { t, num } = useLang();
  const router = useRouter();

  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);

  // Admin-managed landing hero right-side images & left-side text
  const [heroImages, setHeroImages] = useState<string[]>([DEFAULT_HERO_IMAGE]);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroText, setHeroText] = useState<LandingHeroText>(DEFAULT_LANDING_HERO_TEXT);

  const [divisionCounts, setDivisionCounts] = useState<Record<string, number>>({});
  const [heroCounts, setHeroCounts] = useState({
    liveProjects: 0,
    totalShares: 0,
    organizations: 0,
    categories: 0,
  });

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetch(`/api/backend/share-project/public/projects?page=1&limit=100`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      getPublicCategories().catch(() => []),
      getPublicTopOrganizations().catch(() => []),
    ]).then(([projPayload, catRows, orgRows]) => {
      if (!active) return;
      const inner = projPayload?.data?.data ? projPayload.data : projPayload?.data || projPayload || {};
      const rows = Array.isArray(inner?.rows) ? inner.rows : Array.isArray(inner?.data) ? inner.data : Array.isArray(inner) ? inner : [];
      const totalProj = Number(inner?.meta?.total ?? rows.length ?? 0);
      const sharesSum = rows.reduce((sum: number, p: any) => sum + Number(p.totalShares || 0), 0);

      const divMap: Record<string, number> = {};
      for (const d of DIVISIONS) divMap[d] = 0;
      for (const p of rows) {
        const loc = String(p.location || "").toLowerCase();
        for (const d of DIVISIONS) {
          if (loc.includes(d.toLowerCase())) {
            divMap[d] = (divMap[d] || 0) + 1;
          }
        }
      }

      const cats = Array.isArray(catRows) ? catRows : [];
      const orgs = Array.isArray(orgRows) ? orgRows : [];
      setCategories(cats);
      setDivisionCounts(divMap);
      setHeroCounts({
        liveProjects: totalProj,
        totalShares: sharesSum,
        organizations: orgs.length,
        categories: cats.length,
      });
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const load = (force = false) => {
      void getPublicSiteSettings(force)
        .then((res) => {
          if (!active) return;
          const list = Array.isArray(res?.landingHeroImages)
            ? res.landingHeroImages.map((u) => String(u || "").trim()).filter(Boolean)
            : [];
          setHeroImages(list.length > 0 ? list : [DEFAULT_HERO_IMAGE]);
          setHeroSlideIdx(0);
          if (res?.landingHeroText) {
            setHeroText(res.landingHeroText);
          }
        })
        .catch(() => {});
    };
    load(false);
    const onChanged = () => load(true);
    window.addEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    return () => {
      active = false;
      window.removeEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    };
  }, []);

  useEffect(() => {
    if (heroImages.length <= 1) return;
    const id = setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % heroImages.length);
    }, HERO_CYCLE_MS);
    return () => clearInterval(id);
  }, [heroImages.length]);

  const highlightFull = t({ bn: heroText.highlightBn, en: heroText.highlightEn });
  const [typedHighlight, setTypedHighlight] = useState(highlightFull);

  useEffect(() => {
    const segments =
      typeof Intl !== "undefined" && "Segmenter" in Intl
        ? Array.from(
            new Intl.Segmenter("bn", { granularity: "grapheme" }).segment(highlightFull),
            (s) => s.segment,
          )
        : Array.from(highlightFull);

    if (segments.length === 0) {
      setTypedHighlight("");
      return;
    }

    const typeDelay = Math.max(75, Math.min(125, Math.floor(1300 / segments.length)));
    const deleteDelay = Math.max(40, Math.min(75, Math.floor(700 / segments.length)));
    const startPause = 250;
    const usedMs = startPause + segments.length * typeDelay + segments.length * deleteDelay;
    const holdPause = Math.max(1200, HERO_CYCLE_MS - usedMs);

    let idx = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (!deleting) {
        idx += 1;
        setTypedHighlight(segments.slice(0, idx).join(""));
        if (idx >= segments.length) {
          deleting = true;
          timer = setTimeout(tick, holdPause);
          return;
        }
        timer = setTimeout(tick, typeDelay);
      } else {
        idx -= 1;
        setTypedHighlight(segments.slice(0, Math.max(0, idx)).join(""));
        if (idx <= 0) {
          deleting = false;
          timer = setTimeout(tick, startPause);
          return;
        }
        timer = setTimeout(tick, deleteDelay);
      }
    };

    setTypedHighlight("");
    timer = setTimeout(tick, startPause);
    return () => clearTimeout(timer);
  }, [highlightFull]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (keyword.trim()) qs.set("q", keyword.trim());
    if (selectedCategory && selectedCategory !== "all") qs.set("category", selectedCategory);
    const queryStr = qs.toString();
    router.push(queryStr ? `/projects?${queryStr}` : "/projects");
  };

  return (
    <section className="relative isolate mt-[68px] overflow-hidden bg-[#f1f2ff] pb-5 pt-5 sm:pb-6 sm:pt-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_82%_20%,rgba(191,232,255,0.72),transparent_38%),linear-gradient(115deg,#f3f2ff_0%,#f7f8ff_56%,#e8f6ff_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-44 h-[440px] w-[440px] rounded-full border-[36px] border-white/35 sm:-right-24 sm:-top-52 sm:h-[520px] sm:w-[520px]"
      />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid min-h-[230px] items-center md:grid-cols-[1.05fr_.95fr] md:min-h-[290px] lg:min-h-[315px]">
          <div className="relative z-10 py-5 sm:py-6">
            <div>
              <h1 className="max-w-[620px] text-[29px] font-extrabold leading-[1.35] tracking-tight text-[#264b7f] sm:text-4xl lg:text-[40px]">
                <span className="block">{t({ bn: heroText.titleLine1Bn, en: heroText.titleLine1En })}</span>
                <span className="block min-h-[1.35em]">
                  <span className="text-[#f18a00]">
                    {typedHighlight}
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-[0.9em] w-[3px] translate-y-[0.08em] animate-pulse bg-[#f18a00] align-baseline"
                    />
                  </span>
                </span>
                <span className="block">{t({ bn: heroText.titleLine2Bn, en: heroText.titleLine2En })}</span>
              </h1>
            </div>
          </div>

          <div className="relative flex h-[220px] w-full items-center justify-center sm:h-[260px] md:h-[290px] lg:h-[315px]">
            <div className="relative flex h-full w-full items-center justify-center">
              <div aria-hidden="true" className="absolute right-5 top-1/2 h-44 w-44 -translate-y-1/2 rounded-full bg-white/55 ring-1 ring-white/80 sm:h-52 sm:w-52 lg:right-10 lg:h-64 lg:w-64" />
              <div className="group relative z-10 h-[200px] w-full max-w-[560px] overflow-hidden rounded-2xl border-4 border-white shadow-2xl shadow-slate-700/20 sm:h-[240px] md:h-[260px] lg:h-[290px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${heroSlideIdx}-${heroImages[heroSlideIdx] || DEFAULT_HERO_IMAGE}`}
                    initial={{ opacity: 0.35, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.35 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={heroImages[heroSlideIdx] || DEFAULT_HERO_IMAGE}
                      alt=""
                      fill
                      priority
                      sizes="(max-width: 1024px) 45vw, 560px"
                      className="object-cover"
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_HERO_IMAGE;
                      }}
                    />
                  </motion.div>
                </AnimatePresence>

                {heroImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous hero image"
                      onClick={() => setHeroSlideIdx((prev) => (prev - 1 + heroImages.length) % heroImages.length)}
                      className="absolute left-2.5 top-1/2 z-20 -translate-y-1/2 grid h-8 w-8 place-items-center rounded-full bg-slate-900/50 text-white opacity-0 backdrop-blur-xs transition group-hover:opacity-100 hover:bg-slate-900/75 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next hero image"
                      onClick={() => setHeroSlideIdx((prev) => (prev + 1) % heroImages.length)}
                      className="absolute right-2.5 top-1/2 z-20 -translate-y-1/2 grid h-8 w-8 place-items-center rounded-full bg-slate-900/50 text-white opacity-0 backdrop-blur-xs transition group-hover:opacity-100 hover:bg-slate-900/75 cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <div className="absolute bottom-2.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-slate-900/40 px-2.5 py-1 backdrop-blur-xs">
                      {heroImages.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          aria-label={`Hero slide ${idx + 1}`}
                          onClick={() => setHeroSlideIdx(idx)}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === heroSlideIdx ? "w-5 bg-white" : "w-1.5 bg-white/55 hover:bg-white/80"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 rounded-xl border border-white/80 bg-white/95 p-3 shadow-[0_12px_30px_-16px_rgba(30,41,59,0.35)] backdrop-blur-sm sm:p-4">
          <div className="w-full">
          <form onSubmit={handleSearch} className="flex items-center gap-2 rounded-lg border border-[#8da9e8] bg-white p-1 shadow-sm focus-within:ring-2 focus-within:ring-blue-200">
            <Tag className="ml-2 h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={t({ bn: "প্রজেক্ট, লোকেশন বা কিওয়ার্ড লিখুন...", en: "Search by project, location or keyword..." })}
              className="h-9 min-w-0 flex-1 bg-transparent px-1 text-xs text-slate-900 outline-none placeholder:text-slate-400 sm:text-sm"
            />
            <button
              type="submit"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-blue-600 px-3 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 sm:px-4 sm:text-sm"
            >
              <Search className="h-3.5 w-3.5" />
              <span>{t({ bn: "খুঁজুন", en: "Search" })}</span>
            </button>
          </form>
          </div>

          <div>
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <div className="relative inline-flex h-7 items-center rounded-md border border-blue-100 bg-blue-50 px-2 text-[10px] font-semibold text-blue-800 sm:text-[11px]">
              <Building2 className="mr-1.5 h-3 w-3 shrink-0 text-blue-600" />
              <select
                aria-label={t({ bn: "ক্যাটাগরি বাছাই করুন", en: "Choose a category" })}
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="max-w-[145px] appearance-none bg-transparent pr-4 outline-none sm:max-w-none"
              >
                <option value="all">{t({ bn: "সব ক্যাটাগরি", en: "All categories" })}</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-1 h-3 w-3 text-blue-600" />
            </div>
            {DIVISIONS.map((div) => (
              <Link
                key={div}
                href={`/projects?division=${encodeURIComponent(div)}`}
                className="group inline-flex h-7 items-center gap-1 rounded-md border border-blue-100 bg-blue-50 px-2 text-[10px] font-semibold text-blue-800 transition hover:border-blue-300 hover:bg-blue-100 sm:text-[11px]"
              >
                <MapPin className="h-3 w-3 text-blue-600" />
                <span>{div}</span>
                <span className="rounded bg-blue-100 px-1 text-[9px] font-bold text-blue-700">
                  {num(divisionCounts[div] || 0)}
                </span>
              </Link>
            ))}
          </div>
          </div>

          {/* 4 Compact Clickable Summary Cards */}
          <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {[
              {
                icon: FolderKanban,
                label: t({ bn: "লাইভ প্রজেক্ট", en: "Live Projects" }),
                value: heroCounts.liveProjects,
                href: "/projects",
                card: "border-emerald-200/80 bg-emerald-50/70 hover:border-emerald-400 hover:bg-emerald-50",
                iconWrap: "bg-emerald-100 text-emerald-600",
              },
              {
                icon: PieChart,
                label: t({ bn: "মোট শেয়ার", en: "Total Shares" }),
                value: heroCounts.totalShares,
                href: "/shares",
                card: "border-sky-200/80 bg-sky-50/70 hover:border-sky-400 hover:bg-sky-50",
                iconWrap: "bg-sky-100 text-sky-600",
              },
              {
                icon: Landmark,
                label: t({ bn: "অর্গানাইজেশন", en: "Organizations" }),
                value: heroCounts.organizations,
                href: "/organizations",
                card: "border-indigo-200/80 bg-indigo-50/70 hover:border-indigo-400 hover:bg-indigo-50",
                iconWrap: "bg-indigo-100 text-indigo-600",
              },
              {
                icon: LayoutGrid,
                label: t({ bn: "ক্যাটাগরি", en: "Categories" }),
                value: heroCounts.categories,
                href: "/projects/categories",
                card: "border-amber-200/80 bg-amber-50/70 hover:border-amber-400 hover:bg-amber-50",
                iconWrap: "bg-amber-100 text-amber-600",
              },
            ].map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className={`group flex items-center gap-2.5 rounded-lg border px-3 py-2 transition duration-200 hover:-translate-y-0.5 hover:shadow-xs ${card.card}`}
              >
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${card.iconWrap}`}>
                  <card.icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-semibold text-slate-500">{card.label}</p>
                  <p className="text-sm sm:text-base font-extrabold leading-tight text-slate-900 tabular-nums">
                    {num(card.value)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function StatsStrip() {
  const { t, taka } = useLang();
  const sectionColors = useLandingSectionColors();
  const [platformStats, setPlatformStats] = useState<PublicPlatformStats>({
    activeShareholders: 0,
    liveProjects: 0,
    totalCollected: 0,
    totalSharesSold: 0,
  });

  useEffect(() => {
    let active = true;
    void getPublicStats().then((data) => {
      if (active && data) {
        setPlatformStats({
          activeShareholders: Number(data.activeShareholders || 0),
          liveProjects: Number(data.liveProjects || 0),
          totalCollected: Number(data.totalCollected || 0),
          totalSharesSold: Number(data.totalSharesSold || 0),
        });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const items = [
    {
      value: <CountUp to={platformStats.activeShareholders} />,
      label: { bn: "সক্রিয় শেয়ারহোল্ডার", en: "Active shareholders" },
    },
    {
      value: <CountUp to={platformStats.liveProjects} />,
      label: { bn: "চলমান প্রজেক্ট", en: "Live projects" },
    },
    {
      value: <span>{taka(platformStats.totalCollected)}</span>,
      label: { bn: "মোট কালেকশন (৳)", en: "Total collected (৳)" },
    },
    {
      value: <CountUp to={platformStats.totalSharesSold} />,
      label: { bn: "বিক্রিত শেয়ার", en: "Shares sold" },
    },
  ];
  return (
    <section
      className="relative z-10 w-full border-y border-slate-200/80 py-8 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.05)] sm:py-12"
      style={{ backgroundColor: sectionColors.statsStrip }}
    >
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.map((it, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-lg border border-slate-200/80 bg-white/95 px-5 py-7 text-center shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md sm:px-6 sm:py-8"
            >
              <div className="text-2xl font-extrabold tracking-tight text-ink-950 sm:text-4xl">
                {it.value}
              </div>
              <p className="mt-2 text-sm font-medium text-slate-500 sm:text-base">{t(it.label)}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

