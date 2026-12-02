"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Activity, Building2, ChevronDown, ChevronLeft, ChevronRight, Layers, MousePointerClick, Tag } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { CountUp } from "@/components/ui/CountUp";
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
      icon: Activity,
      label: t({ bn: "লাইভ প্রজেক্ট", en: "LIVE PROJECTS" }),
      value: stats.liveProjects,
      href: "/projects",
    },
    {
      icon: Layers,
      label: t({ bn: "মোট শেয়ার", en: "TOTAL SHARES" }),
      value: stats.totalShares,
      href: "/projects?sort=availability",
    },
    {
      icon: Building2,
      label: t({ bn: "অর্গানাইজেশন", en: "ORGANIZATIONS" }),
      value: stats.organizations,
      href: "/organizations",
    },
    {
      icon: MousePointerClick,
      label: t({ bn: "ক্যাটাগরি", en: "CATEGORIES" }),
      value: stats.categories,
      href: "/projects/categories",
    },
  ];

  return (
    <section className="relative isolate mt-[68px] flex min-h-[calc(100vh-68px)] w-full flex-col justify-end overflow-hidden pt-20 pb-10 sm:pt-28 sm:pb-14 text-slate-900">
      {/* 4-Second Right-to-Left Auto-Sliding Background Images (Up to 5 from Admin) */}
      <div className="absolute inset-0 -z-20 bg-slate-100">
        <AnimatePresence mode="sync" custom={slideDirection} initial={false}>
          <motion.img
            key={`${slideIndex}-${slides[slideIndex]}`}
            custom={slideDirection}
            src={slides[slideIndex] || "/image/images1.jpg"}
            alt="Hero background"
            variants={{
              enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0.4 }),
              center: { x: 0, opacity: 1 },
              exit: (dir: number) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0.4 }),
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

      {/* Soft light readability overlay so headline and stats stay crisp on any slide */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-white/80 via-white/60 to-white/40" />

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

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        {/* Headline */}
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
          {t({ bn: "আপনার পছন্দ অনুযায়ী সঠিক শেয়ার প্রজেক্ট খুলুন", en: "Find The Right Project" })}
        </h1>

          {/* 4 Clickable Circular Stat Badges */}
          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:flex sm:flex-wrap sm:items-center sm:gap-8">
            {statItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="group flex min-w-0 items-center gap-2.5 sm:gap-3 rounded-xl p-1 -m-1 transition hover:bg-white/50"
              >
                <div className="grid h-10 w-10 sm:h-14 sm:w-14 shrink-0 place-items-center rounded-full border-2 border-[#1e4d8c] bg-white/90 p-1 shadow-xs transition group-hover:scale-105">
                  <div className="grid h-full w-full place-items-center rounded-full bg-[#1e4d8c] text-white">
                    <item.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[10px] sm:text-[11px] font-bold uppercase tracking-wide text-[#1e4d8c] group-hover:underline">
                    {item.label}
                  </p>
                  <p className="text-base sm:text-xl font-extrabold leading-tight text-[#1e4d8c]">
                    {num(item.value)}
                  </p>
                </div>
              </Link>
            ))}
          </div>

        {/* Navy Search & Filter Bar */}
        <form
          onSubmit={handleSearch}
          className="mt-7 w-full rounded-2xl bg-[#184b8c] p-3.5 sm:p-5 shadow-xl shadow-slate-900/15"
        >
          <div className="grid gap-3 sm:gap-3.5 sm:grid-cols-[1.5fr_1fr_auto]">
            {/* Keyword Search */}
            <div className="relative flex items-center rounded-xl bg-white px-3.5">
              <Tag className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-slate-500" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={t({ bn: "প্রজেক্ট, লোকেশন বা কিওয়ার্ড লিখুন...", en: "Search by project, location or keyword..." })}
                className="h-12 sm:h-14 w-full bg-transparent px-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 outline-none"
              />
            </div>

            {/* Category / Organization Type Dropdown */}
            <div className="relative flex items-center rounded-xl bg-white px-3.5">
              <Building2 className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-slate-500" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="h-12 sm:h-14 w-full appearance-none bg-transparent pl-2.5 pr-8 text-sm sm:text-base font-medium text-slate-700 outline-none"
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
              <ChevronDown className="pointer-events-none absolute right-3.5 h-4 w-4 sm:h-5 sm:w-5 text-slate-500" />
            </div>

            {/* Search Button */}
            <button
              type="submit"
              className="h-12 sm:h-14 rounded-xl bg-[#a8d8a8] px-8 sm:px-10 text-sm sm:text-base font-bold text-slate-900 transition hover:bg-[#94cc94] active:scale-[0.98]"
            >
              {t({ bn: "খুঁজুন", en: "Search" })}
            </button>
          </div>
        </form>

        {/* Division / Location-Wise Filter Pills */}
        <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-2.5 sm:gap-3">
          {DIVISIONS.map((div) => (
            <Link
              key={div}
              href={`/projects?division=${encodeURIComponent(div)}`}
              className="rounded-md bg-[#4d75a8]/90 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#184b8c]"
            >
              {div} ({num(divisionCounts[div] || 0)})
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StatsStrip() {
  const { t, num } = useLang();
  const items = [
    { to: 12480, suffix: "+", label: { bn: "সক্রিয় শেয়ারহোল্ডার", en: "Active shareholders" } },
    { to: 48, suffix: "+", label: { bn: "চলমান প্রজেক্ট", en: "Live projects" } },
    { to: 320, suffix: "Cr+", label: { bn: "মোট কালেকশন (৳)", en: "Total collected (৳)" } },
    { to: 99, suffix: "%", label: { bn: "সময়োচিত রিপোর্ট", en: "On-time reporting" } },
  ];
  return (
    <section className="relative z-10 bg-white pb-4 pt-6">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-black/8 ring-1 ring-black/10 lg:grid-cols-4">
          {items.map((it, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="bg-white/95 p-7 text-center backdrop-blur-xl transition-colors hover:bg-emerald-50/40"
            >
              <div className="text-3xl font-extrabold tracking-tight text-ink-950 sm:text-4xl">
                <CountUp to={it.to} suffix={it.suffix} />
              </div>
              <p className="mt-1 text-sm text-ink-950/60">{t(it.label)}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
