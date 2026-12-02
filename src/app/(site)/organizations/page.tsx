"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Layers,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import {
  getPublicCategories,
  getPublicTopOrganizations,
  type TopOrganizationSummary,
} from "@/lib/share-project-api";

type Rgb = [number, number, number];

const FALLBACK_PALETTES: Rgb[] = [
  [30, 77, 140],   // royal navy blue
  [5, 150, 105],   // emerald
  [79, 70, 229],   // indigo
  [2, 132, 199],   // sky blue
  [217, 70, 239],  // fuchsia/violet
  [225, 29, 72],   // rose
];

function useLogoDominantColor(logoUrl: string | undefined, seed: number): Rgb {
  const fallback = FALLBACK_PALETTES[Math.abs(seed) % FALLBACK_PALETTES.length];
  const [rgb, setRgb] = useState<Rgb>(fallback);

  useEffect(() => {
    setRgb(fallback);
    if (!logoUrl) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 16, 16);
        const { data } = ctx.getImageData(0, 0, 16, 16);
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 120) continue;
          // Skip near-white and near-black pixels so brand color dominates
          if (r > 235 && g > 235 && b > 235) continue;
          if (r < 20 && g < 20 && b < 20) continue;
          rSum += r;
          gSum += g;
          bSum += b;
          count++;
        }
        if (count > 0) {
          setRgb([Math.round(rSum / count), Math.round(gSum / count), Math.round(bSum / count)]);
        }
      } catch {
        // Cross-origin image without CORS header: keep deterministic fallback palette
      }
    };
    img.src = logoUrl;
    return () => {
      cancelled = true;
    };
  }, [logoUrl, seed]);

  return rgb;
}

function TopCarouselOrgCard({
  org,
  t,
  num,
}: {
  org: TopOrganizationSummary;
  t: (bi: { bn: string; en: string }) => string;
  num: (value: number) => string;
}) {
  const [r, g, b] = useLogoDominantColor(org.logoUrl || "/image/logo.jpeg", org.ownerId);
  return (
    <Link
      href={`/organizations/${org.ownerId}`}
      style={{
        background: `linear-gradient(135deg, rgba(${r},${g},${b},0.13) 0%, rgba(255,255,255,0.96) 72%)`,
        borderColor: `rgba(${r},${g},${b},0.28)`,
      }}
      className="group relative flex w-[220px] sm:w-auto sm:min-w-[250px] sm:flex-1 shrink-0 snap-start flex-col justify-between rounded-2xl border p-3.5 sm:p-4 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <img
          src={org.logoUrl || "/image/logo.jpeg"}
          alt={org.organizationName}
          onError={(e) => {
            e.currentTarget.src = "/image/logo.jpeg";
          }}
          className="h-11 w-11 rounded-xl border border-white bg-white object-cover shadow-2xs"
        />
        <ArrowUpRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-900" />
      </div>
      <div className="mt-3">
        <h2 className="truncate text-sm font-extrabold text-slate-900">
          {org.organizationName}
        </h2>
        <span
          style={{ backgroundColor: `rgb(${r},${g},${b})` }}
          className="mt-2 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow-2xs"
        >
          {num(org.publishedCount)} {t({ bn: "টি প্রজেক্ট", en: "Projects" })}
        </span>
      </div>
    </Link>
  );
}

function OrgDirectoryCard({
  org,
  t,
  num,
}: {
  org: TopOrganizationSummary;
  t: (bi: { bn: string; en: string }) => string;
  num: (value: number) => string;
}) {
  const [r, g, b] = useLogoDominantColor(org.logoUrl || "/image/logo.jpeg", org.ownerId);
  return (
    <Link
      href={`/organizations/${org.ownerId}`}
      style={{
        background: `linear-gradient(125deg, rgba(${r},${g},${b},0.12) 0%, rgba(255,255,255,0.97) 58%, rgba(${r},${g},${b},0.05) 100%)`,
        borderColor: `rgba(${r},${g},${b},0.28)`,
      }}
      className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 rounded-2xl border p-4 sm:p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex min-w-0 items-start gap-3 sm:gap-4">
        <img
          src={org.logoUrl || "/image/logo.jpeg"}
          alt={org.organizationName}
          onError={(e) => {
            e.currentTarget.src = "/image/logo.jpeg";
          }}
          className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-xl border-2 border-white bg-white object-cover shadow-xs"
        />
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm sm:text-base font-extrabold text-slate-900">
            {org.organizationName}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-xs font-medium text-slate-600">
            {org.officeAddress || t({ bn: "বাংলাদেশ", en: "Bangladesh" })}
          </p>

          <div className="mt-2.5 sm:mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 sm:px-3 py-1 text-slate-800 ring-1 ring-slate-200/80">
              <Layers className="h-3 w-3 text-emerald-600" />
              {num(org.publishedCount)} {t({ bn: "টি প্রজেক্ট", en: "Projects available" })}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 sm:px-3 py-1 text-slate-800 ring-1 ring-slate-200/80">
              <Users className="h-3 w-3 text-sky-600" />
              {num(org.followerCount)} {t({ bn: "ফলোয়ার", en: "Followers" })}
            </span>
            {org.businessType && (
              <span
                style={{ backgroundColor: `rgb(${r},${g},${b})` }}
                className="inline-flex max-w-full truncate items-center rounded-full px-2.5 sm:px-3 py-1 text-white shadow-2xs"
              >
                {org.businessType}
              </span>
            )}
          </div>
        </div>
      </div>

      <span
        style={{ color: `rgb(${r},${g},${b})` }}
        className="inline-flex w-full sm:w-auto shrink-0 items-center justify-end gap-1 border-t border-slate-200/60 pt-2.5 sm:border-0 sm:pt-0 text-xs font-extrabold group-hover:translate-x-0.5 transition"
      >
        {t({ bn: "বিস্তারিত দেখুন", en: "View Channel" })}
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </Link>
  );
}

export default function OrganizationsDirectoryPage() {
  const { t, num } = useLang();

  const [orgs, setOrgs] = useState<TopOrganizationSummary[]>([]);
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [loading, setLoading] = useState(true);

  // Unified Search + Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [minProjects, setMinProjects] = useState<number>(0);
  const [selectedBusinessType, setSelectedBusinessType] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"projects" | "followers" | "name">("projects");

  // Static Pagination state
  const [pageSize, setPageSize] = useState<number>(5);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Accordion states
  const [openSections, setOpenSections] = useState({
    search: true,
    projects: true,
    industry: true,
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Top carousel
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void Promise.all([
      getPublicTopOrganizations().catch(() => []),
      getPublicCategories().catch(() => []),
    ])
      .then(([orgRows, catRows]) => {
        if (!active) return;
        setOrgs(Array.isArray(orgRows) ? orgRows : []);
        setCategories(Array.isArray(catRows) ? catRows : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const topTenOrgs = useMemo(() => {
    return [...orgs]
      .sort((a, b) => Number(b.publishedCount || 0) - Number(a.publishedCount || 0))
      .slice(0, 10);
  }, [orgs]);

  const businessTypes = useMemo(() => {
    const set = new Set<string>();
    for (const o of orgs) {
      if (o.businessType?.trim()) set.add(o.businessType.trim());
    }
    for (const c of categories) {
      if (c.name?.trim()) set.add(c.name.trim());
    }
    return Array.from(set);
  }, [orgs, categories]);

  const filteredOrgs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = orgs.filter((o) => {
      if (q) {
        const hay = `${o.organizationName || ""} ${o.officeAddress || ""} ${o.businessType || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (minProjects > 0 && Number(o.publishedCount || 0) < minProjects) return false;
      if (
        selectedBusinessType !== "all" &&
        String(o.businessType || "").toLowerCase() !== selectedBusinessType.toLowerCase()
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "followers") {
      return [...list].sort((a, b) => Number(b.followerCount || 0) - Number(a.followerCount || 0));
    }
    if (sortBy === "name") {
      return [...list].sort((a, b) =>
        String(a.organizationName || "").localeCompare(String(b.organizationName || "")),
      );
    }
    return [...list].sort((a, b) => Number(b.publishedCount || 0) - Number(a.publishedCount || 0));
  }, [orgs, searchQuery, minProjects, selectedBusinessType, sortBy]);

  // Reset to page 1 when filters or pageSize change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, minProjects, selectedBusinessType, sortBy, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredOrgs.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrgs = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredOrgs.slice(start, start + pageSize);
  }, [filteredOrgs, safePage, pageSize]);

  const scrollCarousel = (dir: -1 | 1) => {
    if (!carouselRef.current) return;
    const width = carouselRef.current.clientWidth;
    carouselRef.current.scrollBy({ left: dir * Math.max(280, width * 0.75), behavior: "smooth" });
    setActiveSlide((prev) => {
      const maxDots = Math.max(1, Math.ceil(topTenOrgs.length / 4));
      return (prev + dir + maxDots) % maxDots;
    });
  };

  const resetFilters = () => {
    setSearchQuery("");
    setMinProjects(0);
    setSelectedBusinessType("all");
  };

  const hasActiveFilter =
    Boolean(searchQuery.trim()) || minProjects > 0 || selectedBusinessType !== "all";

  const dotCount = Math.max(1, Math.ceil(topTenOrgs.length / 4));

  return (
    <main className="min-h-screen overflow-x-hidden bg-gradient-to-br from-emerald-50/50 via-sky-50/40 to-indigo-50/50 pt-22 sm:pt-24 pb-16 sm:pb-20 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        {/* Top 10 Organizations Carousel */}
        <section className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <h1 className="flex items-center gap-2 text-base sm:text-xl font-extrabold tracking-tight text-slate-900">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xs">
                <Sparkles className="h-4 w-4" />
              </span>
              <span>
                {t({
                  bn: "শীর্ষ ১০টি অর্গানাইজেশন (চলমান প্রজেক্ট)",
                  en: "Top 10 organizations offering projects now",
                })}
              </span>
            </h1>
          </div>

          {loading ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              ))}
            </div>
          ) : topTenOrgs.length > 0 ? (
            <div className="relative mt-4">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Previous organizations"
                className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 hidden sm:grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div
                ref={carouselRef}
                className="flex gap-3 sm:gap-4 overflow-x-auto scroll-smooth pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {topTenOrgs.map((org) => (
                  <TopCarouselOrgCard key={org.ownerId} org={org} t={t} num={num} />
                ))}
              </div>

              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Next organizations"
                className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 hidden sm:grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {dotCount > 1 && (
                <div className="mt-3 flex items-center justify-center gap-1.5">
                  {Array.from({ length: dotCount }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeSlide ? "w-5 bg-indigo-600" : "w-1.5 bg-slate-300"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </section>

        {/* Count + Sort Header */}
        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-white/85 px-4 sm:px-5 py-3.5 shadow-2xs backdrop-blur-sm">
          <p className="text-sm sm:text-base font-extrabold text-slate-900">
            <span className="text-emerald-600">{num(filteredOrgs.length)}</span>{" "}
            {t({
              bn: "টি অর্গানাইজেশন শেয়ার প্রজেক্ট অফার করছে",
              en: "Organizations offer share projects",
            })}
          </p>

          <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-2">
            <span className="text-xs font-semibold text-slate-500">
              {t({ bn: "সর্ট করুন:", en: "Sort by" })}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-indigo-400"
            >
              <option value="projects">{t({ bn: "সর্বাধিক প্রজেক্ট", en: "Most Projects" })}</option>
              <option value="followers">{t({ bn: "সর্বাধিক ফলোয়ার", en: "Most Followers" })}</option>
              <option value="name">{t({ bn: "নাম (A-Z)", en: "Name (A-Z)" })}</option>
            </select>
          </div>
        </div>

        {/* Left Filter Sidebar + Right Organization Cards */}
        <div className="mt-5 grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-[270px_1fr]">
          {/* All Filters Sidebar (Colorized, Single Unified Search) */}
          <aside className="h-fit min-w-0 overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-b from-white via-indigo-50/25 to-emerald-50/25 shadow-xs">
            <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-sky-600 px-4 py-3 text-white">
              <span className="text-sm font-extrabold">
                {t({ bn: "সব ফিল্টার", en: "All Filters" })}
              </span>
              <div className="flex items-center gap-2">
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2 py-1 text-[11px] font-bold text-white hover:bg-white/30"
                  >
                    <RotateCcw className="h-3 w-3" />
                    {t({ bn: "রিসেট", en: "Reset" })}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((v) => !v)}
                  className="inline-flex lg:hidden items-center gap-1 rounded-lg bg-white/20 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white/30"
                >
                  {mobileFiltersOpen
                    ? t({ bn: "বন্ধ করুন", en: "Hide" })
                    : t({ bn: "ফিল্টার", en: "Filters" })}
                  {mobileFiltersOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            <div className={`p-4 ${mobileFiltersOpen ? "block" : "hidden lg:block"}`}>
              {/* Single Unified Search Field */}
              <div className="border-b border-slate-200/70 pb-3.5">
                <button
                  type="button"
                  onClick={() => setOpenSections((s) => ({ ...s, search: !s.search }))}
                  className="flex w-full items-center justify-between text-xs font-bold text-slate-800"
                >
                  <span>{t({ bn: "সার্চ করুন", en: "Search All" })}</span>
                  {openSections.search ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                </button>
                {openSections.search && (
                  <div className="relative mt-2.5">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-indigo-600" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t({
                        bn: "নাম, লোকেশন বা ইন্ডাস্ট্রি লিখুন...",
                        en: "Name, location, or industry...",
                      })}
                      className="w-full rounded-xl border border-indigo-200/80 bg-white py-2 pl-8 pr-3 text-xs text-slate-800 outline-none focus:border-indigo-500"
                    />
                  </div>
                )}
              </div>

              {/* Number of Projects */}
              <div className="border-b border-slate-200/70 py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenSections((s) => ({ ...s, projects: !s.projects }))}
                  className="flex w-full items-center justify-between text-xs font-bold text-slate-800"
                >
                  <span>{t({ bn: "প্রজেক্ট সংখ্যা", en: "Number of Projects" })}</span>
                  {openSections.projects ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                </button>
                {openSections.projects && (
                  <div className="mt-2.5 space-y-1.5 text-xs">
                    {[
                      { value: 0, label: t({ bn: "সব", en: "All" }) },
                      { value: 1, label: t({ bn: "১+ টি প্রজেক্ট", en: "1+ Projects" }) },
                      { value: 3, label: t({ bn: "৩+ টি প্রজেক্ট", en: "3+ Projects" }) },
                      { value: 5, label: t({ bn: "৫+ টি প্রজেক্ট", en: "5+ Projects" }) },
                    ].map((opt) => (
                      <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-slate-700 hover:text-slate-950">
                        <input
                          type="radio"
                          name="minProjects"
                          checked={minProjects === opt.value}
                          onChange={() => setMinProjects(opt.value)}
                          className="accent-indigo-600"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Industry / Business Type */}
              <div className="pt-3.5">
                <button
                  type="button"
                  onClick={() => setOpenSections((s) => ({ ...s, industry: !s.industry }))}
                  className="flex w-full items-center justify-between text-xs font-bold text-slate-800"
                >
                  <span>{t({ bn: "ইন্ডাস্ট্রি / ক্যাটাগরি", en: "Industry Type" })}</span>
                  {openSections.industry ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                </button>
                {openSections.industry && (
                  <div className="mt-2.5 max-h-48 space-y-1.5 overflow-y-auto pr-1 text-xs">
                    <label className="flex cursor-pointer items-center gap-2 text-slate-700 hover:text-slate-950">
                      <input
                        type="radio"
                        name="businessType"
                        checked={selectedBusinessType === "all"}
                        onChange={() => setSelectedBusinessType("all")}
                        className="accent-indigo-600"
                      />
                      <span>{t({ bn: "সব ইন্ডাস্ট্রি", en: "All Industries" })}</span>
                    </label>
                    {businessTypes.map((bt) => (
                      <label key={bt} className="flex cursor-pointer items-center gap-2 text-slate-700 hover:text-slate-950">
                        <input
                          type="radio"
                          name="businessType"
                          checked={selectedBusinessType === bt}
                          onChange={() => setSelectedBusinessType(bt)}
                          className="accent-indigo-600"
                        />
                        <span className="truncate">{bt}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Right Organizations List + Static Pagination */}
          <div className="min-w-0 space-y-4">
            {loading ? (
              <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
              </div>
            ) : paginatedOrgs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <Building2 className="mx-auto h-9 w-9 text-slate-300" />
                <p className="mt-3 text-sm font-bold text-slate-700">
                  {t({ bn: "কোনো অর্গানাইজেশন পাওয়া যায়নি", en: "No organizations match your filters" })}
                </p>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-3 rounded-xl bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    {t({ bn: "সব ফিল্টার রিসেট করুন", en: "Reset all filters" })}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3.5">
                {paginatedOrgs.map((org) => (
                  <OrgDirectoryCard key={org.ownerId} org={org} t={t} num={num} />
                ))}
              </div>
            )}

            {/* Always-Visible Static Pagination Bar with Select Number Option */}
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-white/90 px-4 py-3 shadow-2xs">
              <div className="flex w-full sm:w-auto items-center justify-between sm:justify-start gap-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">
                    {t({ bn: "প্রতি পেজে:", en: "Show:" })}
                  </span>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    aria-label="Items per page"
                    className="rounded-xl border border-indigo-200 bg-indigo-50/50 px-2.5 py-1 text-xs font-bold text-indigo-900 outline-none focus:border-indigo-400"
                  >
                    {[5, 10, 20, 50].map((size) => (
                      <option key={size} value={size}>
                        {num(size)}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="text-[11px] text-slate-500">
                  {filteredOrgs.length > 0
                    ? `${num((safePage - 1) * pageSize + 1)}–${num(Math.min(safePage * pageSize, filteredOrgs.length))} / ${num(filteredOrgs.length)}`
                    : `0 / 0`}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="grid h-8 w-8 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`h-8 min-w-[32px] rounded-xl px-2 text-xs font-bold transition ${
                      page === safePage
                        ? "bg-gradient-to-r from-indigo-600 to-sky-600 text-white shadow-xs"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {num(page)}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="grid h-8 w-8 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
