"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Building2, ChevronDown, ChevronLeft, ChevronRight, Landmark, LayoutGrid, MapPin, PieChart, Rocket, Search, Tag } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { CountUp } from "@/components/ui/CountUp";
import { useLandingSectionColors } from "@/lib/use-landing-colors";
import {
  getPublicCategories,
  getPublicSiteSettings,
  getPublicTopOrganizations,
  HERO_IMAGE_CHANGED_EVENT,
} from "@/lib/share-project-api";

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

  const [slides, setSlides] = useState<string[]>(["/image/images1.jpg"]);
  const [slideIndex, setSlideIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);

  const [stats, setStats] = useState({
    liveProjects: 0,
    totalShares: 0,
    organizations: 0,
    categories: 0,
  });
  const [divisionCounts, setDivisionCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;
    const loadHeroSettings = (force = false) => {
      void getPublicSiteSettings(force).then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.heroSliderImages) && res.heroSliderImages.length > 0
          ? res.heroSliderImages.slice(0, 5)
          : [res?.heroImageUrl || "/image/images1.jpg"];
        setSlides(list);
        setSlideIndex(0);
      });
    };
    loadHeroSettings();
    const onChanged = () => loadHeroSettings(true);
    window.addEventListener(HERO_IMAGE_CHANGED_EVENT, onChanged);
    return () => {
      active = false;
      window.removeEventListener(HERO_IMAGE_CHANGED_EVENT, onChanged);
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = setInterval(() => {
      setSlideDirection(1);
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(id);
  }, [slides.length, slideIndex]);

  const handlePrevSlide = () => {
    if (slides.length <= 1) return;
    setSlideDirection(-1);
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNextSlide = () => {
    if (slides.length <= 1) return;
    setSlideDirection(1);
    setSlideIndex((prev) => (prev + 1) % slides.length);
  };

  useEffect(() => {
    let active = true;
    const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5002").replace(/\/+$/, "");

    void Promise.all([
      fetch(`${apiBase}/realbizpro/api/v1/share-project/public/projects?page=1&limit=100`)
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

      setCategories(Array.isArray(catRows) ? catRows : []);
      setDivisionCounts(divMap);
      setStats({
        liveProjects: totalProj,
        totalShares: sharesSum,
        organizations: Array.isArray(orgRows) ? orgRows.length : 0,
        categories: Array.isArray(catRows) ? catRows.length : 0,
      });
    });

    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (keyword.trim()) qs.set("q", keyword.trim());
    if (selectedCategory && selectedCategory !== "all") qs.set("category", selectedCategory);
    const queryStr = qs.toString();
    router.push(queryStr ? `/projects?${queryStr}` : "/projects");
  };

  const statItems = [
    {
      icon: Rocket,
      label: t({ bn: "লাইভ প্রজেক্ট", en: "LIVE PROJECTS" }),
      value: stats.liveProjects,
      href: "/projects",
    },
    {
      icon: PieChart,
      label: t({ bn: "মোট শেয়ার", en: "TOTAL SHARES" }),
      value: stats.totalShares,
      href: "/projects?sort=availability",
    },
    {
      icon: Landmark,
      label: t({ bn: "অর্গানাইজেশন", en: "ORGANIZATIONS" }),
      value: stats.organizations,
      href: "/organizations",
    },
    {
      icon: LayoutGrid,
      label: t({ bn: "ক্যাটাগরি", en: "CATEGORIES" }),
      value: stats.categories,
      href: "/projects/categories",
    },
  ];

  return (
    <section className="relative isolate mt-[68px] flex min-h-[calc(100svh-68px)] sm:h-[calc(100vh-68px)]  flex-col justify-end overflow-hidden pt-4 pb-5 sm:pt-8 sm:pb-8 text-slate-900 ">
      {/* 4-Second Right-to-Left Auto-Sliding Background Images (Up to 5 from Admin) */}
      <div className="absolute inset-0 -z-20 bg-slate-100 ">
        <AnimatePresence mode="sync" custom={slideDirection} initial={false}>
          <motion.img
            key={`${slideIndex}-${slides[slideIndex]}`}
            custom={slideDirection}
            src={slides[slideIndex] || "/image/images1.jpg"}
            alt="Hero background"
            variants={{
              enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 1 }),
              center: { x: 0, opacity: 1 },
              exit: (dir: number) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 1 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.65, ease: "easeInOut" }}
            onError={(e) => {
              e.currentTarget.src = "/image/images1.jpg";
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>
      </div>

      {/* Left & Right Slider Arrow Buttons */}
      <button
        type="button"
        onClick={handlePrevSlide}
        aria-label="Previous background slide"
        className="absolute left-2 sm:left-4 top-1/3 sm:top-1/2 -translate-y-1/2 z-20 hidden sm:grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-full border border-white/60 bg-slate-900/35 text-white backdrop-blur-sm transition hover:bg-slate-900/60 active:scale-95"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={handleNextSlide}
        aria-label="Next background slide"
        className="absolute right-2 sm:right-4 top-1/3 sm:top-1/2 -translate-y-1/2 z-20 hidden sm:grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-full border border-white/60 bg-slate-900/35 text-white backdrop-blur-sm transition hover:bg-slate-900/60 active:scale-95"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-blue-200/45 bg-blue-500/15 p-4 sm:p-6 backdrop-blur-[2px] shadow-2xl shadow-slate-900/10">
          {/* Top Eyebrow + Headline */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1 text-[11px] font-bold tracking-wide text-emerald-800 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {t({ bn: "লাইভ শেয়ার মার্কেটপ্লেস", en: "Live Share Marketplace" })}
            </span>
          </div>

          <h1 className="mt-3 text-2xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_2px_12px_rgba(15,23,42,0.65)]">
            {t({ bn: "আপনার পছন্দ অনুযায়ী সঠিক শেয়ার প্রজেক্ট খুজুন", en: "Find The Right Project" })}
          </h1>

          {/* 4 Clickable Unique Tinted Stat Cards (2x2 on mobile, 4-col on desktop) */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
            {statItems.map((item, idx) => {
              const accents = [
                {
                  card: "border-emerald-200/90 bg-gradient-to-br from-emerald-50/95 via-white/90 to-teal-100/75 hover:border-emerald-400",
                  glow: "bg-emerald-400",
                  iconBg: "from-emerald-400 via-emerald-500 to-teal-600 shadow-emerald-500/25",
                  iconColor: "text-emerald-600",
                  label: "text-emerald-800/75",
                  num: "text-emerald-900",
                },
                {
                  card: "border-indigo-200/90 bg-gradient-to-br from-indigo-50/95 via-white/90 to-violet-100/75 hover:border-indigo-400",
                  glow: "bg-indigo-400",
                  iconBg: "from-indigo-400 via-indigo-500 to-violet-600 shadow-indigo-500/25",
                  iconColor: "text-indigo-600",
                  label: "text-indigo-800/75",
                  num: "text-indigo-900",
                },
                {
                  card: "border-sky-200/90 bg-gradient-to-br from-sky-50/95 via-white/90 to-cyan-100/75 hover:border-sky-400",
                  glow: "bg-sky-400",
                  iconBg: "from-sky-400 via-cyan-500 to-blue-600 shadow-sky-500/25",
                  iconColor: "text-sky-600",
                  label: "text-sky-800/75",
                  num: "text-sky-900",
                },
                {
                  card: "border-amber-200/90 bg-gradient-to-br from-amber-50/95 via-white/90 to-orange-100/75 hover:border-amber-400",
                  glow: "bg-amber-400",
                  iconBg: "from-amber-400 via-orange-500 to-rose-500 shadow-amber-500/25",
                  iconColor: "text-orange-600",
                  label: "text-amber-800/75",
                  num: "text-amber-950",
                },
              ];
              const accent = accents[idx % accents.length];
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`group relative flex min-w-0 items-center gap-3 overflow-hidden rounded-2xl border p-3 sm:p-3.5 shadow-sm backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${accent.card}`}
                >
                  <span
                    className={`pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full ${accent.glow} opacity-20 blur-xl transition group-hover:opacity-35`}
                  />
                  <div
                    className={`relative h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-full bg-gradient-to-tr ${accent.iconBg} p-[2.5px] shadow-md transition duration-300 group-hover:scale-105`}
                  >
                    <div className="grid h-full w-full place-items-center rounded-full bg-white/95 backdrop-blur-sm">
                      <item.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${accent.iconColor}`} />
                    </div>
                  </div>
                  <div className="relative min-w-0">
                    <p className={`truncate text-[10px] sm:text-[11px] font-bold uppercase tracking-wide ${accent.label}`}>
                      {item.label}
                    </p>
                    <p className={`text-lg sm:text-xl font-extrabold leading-tight tabular-nums ${accent.num}`}>
                      {num(item.value)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Search & Filter Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-4 w-full"
          >
            <div className="grid gap-2.5 sm:gap-3 sm:grid-cols-[1.5fr_1fr_auto]">
              {/* Keyword Search */}
              <div className="relative flex items-center rounded-xl border border-slate-200/90 bg-white px-3.5 shadow-sm focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/30">
                <Tag className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder={t({ bn: "প্রজেক্ট, লোকেশন বা কিওয়ার্ড লিখুন...", en: "Search by project, location or keyword..." })}
                  className="h-12 sm:h-13 w-full bg-transparent px-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 outline-none"
                />
              </div>

              {/* Category / Organization Type Dropdown */}
              <div className="relative flex items-center rounded-xl border border-slate-200/90 bg-white px-3.5 shadow-sm focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/30">
                <Building2 className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-slate-400" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="h-12 sm:h-13 w-full appearance-none bg-transparent pl-2.5 pr-8 text-sm sm:text-base font-medium text-slate-700 outline-none"
                >
                  <option value="all">
                    {t({ bn: "সব ক্যাটাগরি / অর্গানাইজেশন টাইপ", en: "All Categories / Org Type" })}
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
              </div>

              {/* Search Button */}
              <button
                type="submit"
                className="inline-flex h-12 sm:h-13 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-7 sm:px-9 text-sm sm:text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:from-emerald-300 hover:to-teal-300 active:scale-[0.98]"
              >
                <Search className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>{t({ bn: "খুঁজুন", en: "Search" })}</span>
              </button>
            </div>
          </form>

          {/* Division / Location-Wise Glass Chips */}
          <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-2">
            {DIVISIONS.map((div) => (
              <Link
                key={div}
                href={`/projects?division=${encodeURIComponent(div)}`}
                className="group inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/80 px-3 py-1.5 text-xs font-bold text-slate-800 shadow-2xs backdrop-blur-sm transition hover:border-emerald-500 hover:bg-emerald-600 hover:text-white"
              >
                <MapPin className="h-3 w-3 text-emerald-600 transition group-hover:text-white" />
                <span>{div}</span>
                <span className="rounded-full bg-slate-900/10 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-700 transition group-hover:bg-white/20 group-hover:text-white">
                  {num(divisionCounts[div] || 0)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function StatsStrip() {
  const { t } = useLang();
  const sectionColors = useLandingSectionColors();
  const items = [
    { to: 12480, suffix: "+", label: { bn: "সক্রিয় শেয়ারহোল্ডার", en: "Active shareholders" } },
    { to: 48, suffix: "+", label: { bn: "চলমান প্রজেক্ট", en: "Live projects" } },
    { to: 320, suffix: t({ bn: " কোটি+", en: "Cr+" }), label: { bn: "মোট কালেকশন (৳)", en: "Total collected (৳)" } },
    { to: 99, suffix: "%", label: { bn: "সময়োচিত রিপোর্ট", en: "On-time reporting" } },
  ];
  return (
    <section className="relative z-10 bg-white pt-4 pb-6">
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div
          className="grid grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-2xl border border-slate-200/80"
          style={{ backgroundColor: sectionColors.statsStrip }}
        >
          {items.map((it, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className={`bg-transparent px-3 py-5 text-center transition-colors hover:bg-white/60 border-slate-200 ${
                i % 2 === 0 ? "border-r" : "lg:border-r"
              } ${i === items.length - 1 ? "lg:border-r-0" : ""} ${
                i >= 2 ? "border-t lg:border-t-0" : ""
              }`}
            >
              <div className="text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl">
                <CountUp to={it.to} suffix={it.suffix} />
              </div>
              <p className="mt-1 text-xs sm:text-sm font-medium text-slate-500">{t(it.label)}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
