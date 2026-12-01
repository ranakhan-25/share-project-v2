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
  MapPin,
  RotateCcw,
  Search,
  Users,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import {
  getPublicCategories,
  getPublicTopOrganizations,
  type TopOrganizationSummary,
} from "@/lib/share-project-api";

export default function OrganizationsDirectoryPage() {
  const { t, num } = useLang();

  const [orgs, setOrgs] = useState<TopOrganizationSummary[]>([]);
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [nameQuery, setNameQuery] = useState("");
  const [minProjects, setMinProjects] = useState<number>(0);
  const [selectedBusinessType, setSelectedBusinessType] = useState<string>("all");
  const [locationQuery, setLocationQuery] = useState("");
  const [sortBy, setSortBy] = useState<"projects" | "followers" | "name">("projects");

  // Accordion states
  const [openSections, setOpenSections] = useState({
    name: true,
    projects: true,
    industry: true,
    location: true,
  });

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
    const q = nameQuery.trim().toLowerCase();
    const loc = locationQuery.trim().toLowerCase();
    const list = orgs.filter((o) => {
      if (q && !String(o.organizationName || "").toLowerCase().includes(q)) return false;
      if (minProjects > 0 && Number(o.publishedCount || 0) < minProjects) return false;
      if (
        selectedBusinessType !== "all" &&
        String(o.businessType || "").toLowerCase() !== selectedBusinessType.toLowerCase()
      ) {
        return false;
      }
      if (loc && !String(o.officeAddress || "").toLowerCase().includes(loc)) return false;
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
  }, [orgs, nameQuery, minProjects, selectedBusinessType, locationQuery, sortBy]);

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
    setNameQuery("");
    setMinProjects(0);
    setSelectedBusinessType("all");
    setLocationQuery("");
  };

  const hasActiveFilter =
    Boolean(nameQuery.trim()) ||
    minProjects > 0 ||
    selectedBusinessType !== "all" ||
    Boolean(locationQuery.trim());

  const dotCount = Math.max(1, Math.ceil(topTenOrgs.length / 4));

  return (
    <main className="min-h-screen bg-slate-50/80 pt-24 pb-20 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        {/* Top 10 Organizations Carousel */}
        <section>
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
              {t({
                bn: "শীর্ষ ১০টি অর্গানাইজেশন (চলমান প্রজেক্ট)",
                en: "Top 10 organizations offering projects now",
              })}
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
                className="flex gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {topTenOrgs.map((org) => (
                  <Link
                    key={org.ownerId}
                    href={`/organizations/${org.ownerId}`}
                    className="group relative flex min-w-[235px] sm:min-w-[250px] flex-1 flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition hover:border-emerald-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <img
                        src={org.logoUrl || "/image/logo.jpeg"}
                        alt={org.organizationName}
                        onError={(e) => {
                          e.currentTarget.src = "/image/logo.jpeg";
                        }}
                        className="h-11 w-11 rounded-xl border border-slate-100 bg-white object-cover"
                      />
                      <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-600" />
                    </div>
                    <div className="mt-3">
                      <h2 className="truncate text-sm font-extrabold text-slate-900 group-hover:text-emerald-700">
                        {org.organizationName}
                      </h2>
                      <span className="mt-2 inline-flex items-center rounded-full bg-gradient-to-r from-indigo-600 to-sky-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-2xs">
                        {num(org.publishedCount)} {t({ bn: "টি প্রজেক্ট", en: "Projects" })}
                      </span>
                    </div>
                  </Link>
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
                        idx === activeSlide ? "w-5 bg-emerald-600" : "w-1.5 bg-slate-300"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </section>

        {/* Count + Sort Header */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <p className="text-base sm:text-lg font-extrabold text-slate-900">
            <span className="text-emerald-600">{num(filteredOrgs.length)}</span>{" "}
            {t({
              bn: "টি অর্গানাইজেশন শেয়ার প্রজেক্ট অফার করছে",
              en: "Organizations offer share projects",
            })}
          </p>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">
              {t({ bn: "সর্ট করুন:", en: "Sort by" })}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-emerald-400"
            >
              <option value="projects">{t({ bn: "সর্বাধিক প্রজেক্ট", en: "Most Projects" })}</option>
              <option value="followers">{t({ bn: "সর্বাধিক ফলোয়ার", en: "Most Followers" })}</option>
              <option value="name">{t({ bn: "নাম (A-Z)", en: "Name (A-Z)" })}</option>
            </select>
          </div>
        </div>

        {/* Left Filter Sidebar + Right Organization Cards */}
        <div className="mt-5 grid gap-6 lg:grid-cols-[270px_1fr]">
          {/* All Filters Sidebar */}
          <aside className="h-fit rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-sm font-extrabold text-slate-900">
                {t({ bn: "সব ফিল্টার", en: "All Filters" })}
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  {t({ bn: "রিসেট", en: "Reset" })}
                </button>
              )}
            </div>

            {/* Organization Name */}
            <div className="border-b border-slate-100 py-3.5">
              <button
                type="button"
                onClick={() => setOpenSections((s) => ({ ...s, name: !s.name }))}
                className="flex w-full items-center justify-between text-xs font-bold text-slate-800"
              >
                <span>{t({ bn: "অর্গানাইজেশনের নাম", en: "Organization Name" })}</span>
                {openSections.name ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
              </button>
              {openSections.name && (
                <div className="relative mt-2.5">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                  <input
                    type="text"
                    value={nameQuery}
                    onChange={(e) => setNameQuery(e.target.value)}
                    placeholder={t({ bn: "নাম লিখুন...", en: "Type organization name..." })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-8 pr-3 text-xs text-slate-800 outline-none focus:border-emerald-400 focus:bg-white"
                  />
                </div>
              )}
            </div>

            {/* Number of Projects */}
            <div className="border-b border-slate-100 py-3.5">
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
                    <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-slate-600 hover:text-slate-900">
                      <input
                        type="radio"
                        name="minProjects"
                        checked={minProjects === opt.value}
                        onChange={() => setMinProjects(opt.value)}
                        className="accent-emerald-600"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Industry / Business Type */}
            <div className="border-b border-slate-100 py-3.5">
              <button
                type="button"
                onClick={() => setOpenSections((s) => ({ ...s, industry: !s.industry }))}
                className="flex w-full items-center justify-between text-xs font-bold text-slate-800"
              >
                <span>{t({ bn: "ইন্ডাস্ট্রি / ক্যাটাগরি", en: "Industry Type" })}</span>
                {openSections.industry ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
              </button>
              {openSections.industry && (
                <div className="mt-2.5 max-h-44 space-y-1.5 overflow-y-auto pr-1 text-xs">
                  <label className="flex cursor-pointer items-center gap-2 text-slate-600 hover:text-slate-900">
                    <input
                      type="radio"
                      name="businessType"
                      checked={selectedBusinessType === "all"}
                      onChange={() => setSelectedBusinessType("all")}
                      className="accent-emerald-600"
                    />
                    <span>{t({ bn: "সব ইন্ডাস্ট্রি", en: "All Industries" })}</span>
                  </label>
                  {businessTypes.map((bt) => (
                    <label key={bt} className="flex cursor-pointer items-center gap-2 text-slate-600 hover:text-slate-900">
                      <input
                        type="radio"
                        name="businessType"
                        checked={selectedBusinessType === bt}
                        onChange={() => setSelectedBusinessType(bt)}
                        className="accent-emerald-600"
                      />
                      <span className="truncate">{bt}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Location */}
            <div className="pt-3.5">
              <button
                type="button"
                onClick={() => setOpenSections((s) => ({ ...s, location: !s.location }))}
                className="flex w-full items-center justify-between text-xs font-bold text-slate-800"
              >
                <span>{t({ bn: "লোকেশন", en: "Location" })}</span>
                {openSections.location ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
              </button>
              {openSections.location && (
                <div className="relative mt-2.5">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder={t({ bn: "যেমন: ঢাকা, চট্টগ্রাম...", en: "e.g. Dhaka, Banani..." })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-8 pr-3 text-xs text-slate-800 outline-none focus:border-emerald-400 focus:bg-white"
                  />
                </div>
              )}
            </div>
          </aside>

          {/* Right Organizations List */}
          <div className="space-y-3.5">
            {loading ? (
              <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
                <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
              </div>
            ) : filteredOrgs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <Building2 className="mx-auto h-9 w-9 text-slate-300" />
                <p className="mt-3 text-sm font-bold text-slate-700">
                  {t({ bn: "কোনো অর্গানাইজেশন পাওয়া যায়নি", en: "No organizations match your filters" })}
                </p>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-3 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    {t({ bn: "সব ফিল্টার রিসেট করুন", en: "Reset all filters" })}
                  </button>
                )}
              </div>
            ) : (
              filteredOrgs.map((org) => (
                <Link
                  key={org.ownerId}
                  href={`/organizations/${org.ownerId}`}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-emerald-300 hover:shadow-md"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={org.logoUrl || "/image/logo.jpeg"}
                      alt={org.organizationName}
                      onError={(e) => {
                        e.currentTarget.src = "/image/logo.jpeg";
                      }}
                      className="h-14 w-14 shrink-0 rounded-xl border border-slate-100 bg-white object-cover"
                    />
                    <div className="min-w-0">
                      <h3 className="text-base font-extrabold text-slate-900 group-hover:text-emerald-700">
                        {org.organizationName}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                        {org.officeAddress || t({ bn: "বাংলাদেশ", en: "Bangladesh" })}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                          <Layers className="h-3 w-3 text-emerald-600" />
                          {num(org.publishedCount)} {t({ bn: "টি প্রজেক্ট", en: "Projects available" })}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                          <Users className="h-3 w-3 text-sky-600" />
                          {num(org.followerCount)} {t({ bn: "ফলোয়ার", en: "Followers" })}
                        </span>
                        {org.businessType && (
                          <span className="inline-flex items-center rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-1 text-white shadow-2xs">
                            {org.businessType}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 self-end sm:self-center text-xs font-bold text-emerald-700 group-hover:translate-x-0.5 transition">
                    {t({ bn: "বিস্তারিত দেখুন", en: "View Channel" })}
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
