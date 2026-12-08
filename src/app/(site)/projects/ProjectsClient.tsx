"use client";


import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Building2,
  MapPin,
  PlusCircle,
  Search,
  Share2,
  SlidersHorizontal,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { PageHero } from "@/components/site/sections/PageHero";
import { ImageTintedCard } from "@/components/ui/ImageTintedCard";
import { ShareProjectModal } from "@/components/share/ShareProjectModal";
import {
  getPublicCategories,
  getPublicProjects,
  getPublicSiteSettings,
  peekCachedPublicProjects,
  SITE_SETTINGS_CHANGED_EVENT,
  type ShareApiProject,
} from "@/lib/share-project-api";
import { getProjectDefaultImage } from "@/lib/project-defaults";
import { ProjectCardImageSlider } from "@/components/ui/ProjectCardImageSlider";
import type { OwnerProject } from "@/lib/owner-projects";
import type { InvestorProject } from "@/data/investorProjects";

interface ProjectsCacheEntry {
  rows: OwnerProject[];
  total: number;
  totalPages: number;
  timestamp: number;
}
const projectsPageCache = new Map<number, ProjectsCacheEntry>();

function getClientApiBase(): string {
  const hostname =
    typeof window !== "undefined" && window.location.hostname
      ? window.location.hostname
      : "127.0.0.1";
  let base = process.env.NEXT_PUBLIC_API_BASE_URL || `http://${hostname}:5002`;
  if (base.includes("localhost")) {
    base = base.replace("localhost", hostname === "localhost" ? "127.0.0.1" : hostname);
  }
  return base.replace(/\/+$/, "");
}

function mapRawProjects(data: unknown[]): OwnerProject[] {
  const API_BASE = getClientApiBase();
  return (data as Record<string, unknown>[]).map((project) => {
    let thumb = String(project.thumbnailUrl || "");
    if (thumb && thumb.startsWith("/")) {
      thumb = `${API_BASE}${thumb}`;
    }
    return {
      id: String(project.uuid || project.id || ""),
      name: String(project.name || ""),
      location: String(project.location || ""),
      category: String(
        (project.category as { name?: string } | undefined)?.name || "",
      ),
      thumbnail: thumb,
      gallery: (() => {
        const list: string[] = [];
        if (thumb) list.push(thumb);
        if (Array.isArray(project.images)) {
          for (const im of project.images as any[]) {
            const raw = typeof im === "string" ? im : im?.url || "";
            if (typeof raw === "string" && raw.trim()) {
              const resolved = raw.trim().startsWith("/") ? `${API_BASE}${raw.trim()}` : raw.trim();
              if (!list.includes(resolved)) list.push(resolved);
            }
          }
        }
        return list;
      })(),
      pricePerShare: Number(project.pricePerShare || 0),
      totalShares: Number(project.totalShares || 0),
      bookedShares: Number(project.bookedShares || 0),
      soldShares: Number(project.soldShares ?? project.bookedShares ?? 0),
      availableShares: Number(
        project.availableShares ??
          Math.max(0, Number(project.totalShares || 0) - Number(project.soldShares ?? project.bookedShares ?? 0)),
      ),
      expectedAnnualReturn: Number(project.expectedAnnualReturn || 0),
      startDate: String(project.startDate || ""),
      endDate: String(project.endDate || ""),
      description: String(project.description || ""),
      documents: Array.isArray(project.documents)
        ? project.documents.map((document) =>
            String((document as { title?: string }).title || ""),
          )
        : [],
      status: "published",
    };
  }) as OwnerProject[];
}

export type ProjectsClientProps = {
  initialProjects?: ShareApiProject[];
  initialTotal?: number;
  initialCategories?: Array<{
    id: number;
    name: string;
    code: string;
    coverImageUrl?: string | null;
    defaultImageUrl?: string | null;
  }>;
  initialBannerSlides?: string[];
};

export default function ProjectsClient({
  initialProjects = [],
  initialTotal = 0,
  initialCategories = [],
  initialBannerSlides,
}: ProjectsClientProps) {
  const { t, taka, num } = useLang();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");
  const pageSize = 8;
  const [ownerPublished, setOwnerPublished] = useState<OwnerProject[]>(() => {
    if (projectsPageCache.has(1)) return projectsPageCache.get(1)!.rows;
    if (initialProjects.length > 0) return mapRawProjects(initialProjects as unknown[]);
    const cachedRaw = peekCachedPublicProjects();
    if (cachedRaw.length > 0) return mapRawProjects(cachedRaw as unknown[]);
    return [];
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(() => {
    if (projectsPageCache.has(1)) return projectsPageCache.get(1)!.totalPages;
    const cachedLen = initialProjects.length || peekCachedPublicProjects().length;
    const total = initialTotal || cachedLen;
    return total > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1;
  });
  const [totalProjects, setTotalProjects] = useState(() => {
    if (projectsPageCache.has(1)) return projectsPageCache.get(1)!.total;
    return initialTotal || initialProjects.length || peekCachedPublicProjects().length;
  });
  const [loading, setLoading] = useState(() => {
    return !projectsPageCache.has(1) && initialProjects.length === 0 && peekCachedPublicProjects().length === 0;
  });
  const [sharingProject, setSharingProject] = useState<{ id: string; name: string; location?: string } | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [categoryMetaList, setCategoryMetaList] = useState<
    Array<{ id: number; name: string; code: string; coverImageUrl?: string | null; defaultImageUrl?: string | null }>
  >(initialCategories);
  const [bannerSlides, setBannerSlides] = useState<string[]>(
    initialBannerSlides && initialBannerSlides.length > 0 ? initialBannerSlides : ["/image/images1.jpg"],
  );
  const [bannerSlideIndex, setBannerSlideIndex] = useState(0);
  const [bannerSlideDirection, setBannerSlideDirection] = useState<1 | -1>(1);
  const hasFilter = Boolean(query.trim()) || category !== "all";

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const qParam = sp.get("q");
      const divParam = sp.get("division");
      const catParam = sp.get("category");
      const sortParam = sp.get("sort");
      if (qParam) setQuery(qParam);
      else if (divParam) setQuery(divParam);
      if (catParam) setCategory(catParam);
      if (sortParam) setSort(sortParam);
    }
    void getPublicCategories()
      .then((rows) => setCategoryMetaList(Array.isArray(rows) ? rows : []))
      .catch(() => setCategoryMetaList([]));

    let active = true;
    const loadBanner = (force = false) => {
      void getPublicSiteSettings(force).then((res) => {
        if (!active) return;
        const slides = Array.isArray(res?.heroSliderImages) && res.heroSliderImages.length > 0
          ? res.heroSliderImages.slice(0, 5)
          : [res?.projectsBannerImageUrl || res?.heroImageUrl || "/image/images1.jpg"];
        setBannerSlides(slides);
        setBannerSlideIndex(0);
      });
    };
    loadBanner(false);
    const onSettingsChanged = () => loadBanner(true);
    window.addEventListener(SITE_SETTINGS_CHANGED_EVENT, onSettingsChanged);
    return () => {
      active = false;
      window.removeEventListener(SITE_SETTINGS_CHANGED_EVENT, onSettingsChanged);
    };
  }, []);

  useEffect(() => {
    if (bannerSlides.length <= 1) return;
    const id = setInterval(() => {
      setBannerSlideDirection(1);
      setBannerSlideIndex((previous) => (previous + 1) % bannerSlides.length);
    }, 4000);
    return () => clearInterval(id);
  }, [bannerSlides.length, bannerSlideIndex]);

  useEffect(() => {
    let active = true;
    const cached = projectsPageCache.get(1);
    if (cached) {
      setOwnerPublished(cached.rows);
      setTotalProjects(cached.total);
      setTotalPages(cached.totalPages);
      setLoading(false);
    } else if (initialProjects.length > 0) {
      setLoading(false);
    }

    getPublicProjects(1, 100)
      .then((payload) => {
        if (!active) return;
        const data = Array.isArray(payload?.data) ? payload.data : [];
        const meta = payload?.meta;
        const rows = mapRawProjects(data as unknown[]);
        const total = Number(meta?.total ?? rows.length);
        const pages = Math.max(1, Math.ceil(total / pageSize));

        projectsPageCache.set(1, {
          rows,
          total,
          totalPages: pages,
          timestamp: Date.now(),
        });

        setOwnerPublished(rows);
        setTotalProjects(total);
        setTotalPages(pages);
      })
      .catch(() => {
        if (!active) return;
        if (!cached && initialProjects.length === 0) {
          setOwnerPublished([]);
          setTotalProjects(0);
          setTotalPages(1);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [initialProjects.length, pageSize]);

  const publishedProjects: InvestorProject[] = useMemo(
    () =>
      ownerPublished.map((project, idx) => ({
        id: project.id,
        name: { bn: project.name, en: project.name },
        location: { bn: project.location, en: project.location },
        category: { bn: project.category, en: project.category },
        status: "funding",
        image:
          project.thumbnail ||
          getProjectDefaultImage(project.category, idx),
        images:
          Array.isArray(project.gallery) && project.gallery.length > 0
            ? project.gallery
            : [project.thumbnail || getProjectDefaultImage(project.category, idx)],
        pricePerShare: project.pricePerShare,
        totalShares: project.totalShares,
        soldShares: Number((project as any).soldShares ?? (project as any).bookedShares ?? 0),
        returnRate: project.expectedAnnualReturn,
        duration: {
          bn:
            project.startDate && project.endDate
              ? `${project.startDate.slice(0, 10)} - ${project.endDate.slice(0, 10)}`
              : "উল্লেখ নেই",
          en:
            project.startDate && project.endDate
              ? `${project.startDate.slice(0, 10)} - ${project.endDate.slice(0, 10)}`
              : "Not specified",
        },
        description: { bn: project.description, en: project.description },
        documents: project.documents,
      })),
    [ownerPublished],
  );

  const visibleProjects = useMemo(() => publishedProjects, [publishedProjects]);

  const categories = useMemo(
    () => [
      "all",
      ...Array.from(new Set(visibleProjects.map((p) => p.category.en))),
    ],
    [visibleProjects],
  );
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = visibleProjects.filter((p) => {
      const search =
        `${t(p.name)} ${t(p.location)} ${t(p.category)}`.toLowerCase();
      return (
        (!q || search.includes(q)) &&
        (category === "all" || p.category.en === category)
      );
    });
    if (sort === "price-low")
      rows.sort((a, b) => a.pricePerShare - b.pricePerShare);
    if (sort === "return-high")
      rows.sort((a, b) => b.returnRate - a.returnRate);
    if (sort === "availability")
      rows.sort(
        (a, b) => b.totalShares - b.soldShares - (a.totalShares - a.soldShares),
      );
    return rows;
  }, [category, query, sort, t, visibleProjects]);
  const filteredTotalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const listingTotalPages = hasFilter ? filteredTotalPages : Math.max(totalPages, filteredTotalPages);
  const displayedProjects = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="flex flex-col">
      {/* ───────────────── PROJECTS HERO BANNER ───────────────── */}
      <section className="order-1 relative isolate mt-[68px] flex min-h-[360px] flex-col justify-center overflow-hidden bg-slate-950 py-8 sm:min-h-[400px] sm:py-10">
        <div className="absolute inset-0 -z-20 bg-slate-900">
          <AnimatePresence mode="sync" custom={bannerSlideDirection} initial={false}>
            <motion.img
              key={`${bannerSlideIndex}-${bannerSlides[bannerSlideIndex]}`}
              custom={bannerSlideDirection}
              src={bannerSlides[bannerSlideIndex] || "/image/images1.jpg"}
              alt=""
              aria-hidden="true"
              variants={{
                enter: (direction: number) => ({ x: direction > 0 ? "100%" : "-100%", opacity: 1 }),
                center: { x: 0, opacity: 1 },
                exit: (direction: number) => ({ x: direction > 0 ? "-100%" : "100%", opacity: 1 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.65, ease: "easeInOut" }}
              onError={(event) => {
                event.currentTarget.src = "/image/images1.jpg";
              }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>
        </div>
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/85 via-slate-950/60 to-slate-950/35 backdrop-blur-[2px]" />

        <div className="relative mx-auto w-full max-w-7xl px-5 text-center sm:px-8">
            <div className="mx-auto w-full max-w-4xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/40 bg-emerald-300/15 px-3.5 py-1.5 text-xs font-bold text-emerald-100 backdrop-blur-sm">
                {t({ bn: "যাচাইকৃত বিনিয়োগের সুযোগ", en: "Verified investment opportunities" })}
              </div>

              <h1 className="mx-auto mt-5 max-w-4xl text-3xl font-extrabold leading-[1.18] tracking-tight text-white sm:text-4xl lg:text-5xl">
                {t({ bn: "সেরা বাণিজ্যিক প্রজেক্টে", en: "Invest in verified" })}{" "}
                <span className="text-emerald-300">
                  {t({ bn: "নিরাপদে বিনিয়োগ করুন", en: "commercial projects" })}
                </span>
              </h1>

              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
                {t({
                  bn: "প্রতিটি প্রজেক্ট আইনি অডিট ও আর্থিক যাচাইয়ের পর লাইভ করা হয়। স্বচ্ছ হিসাব ও নিয়মিত রিটার্নের মাধ্যমে সহজেই যৌথ মালিকানায় যুক্ত হোন।",
                  en: "Every project is legally audited and financially vetted before going live. Co-own commercial assets with transparent reporting and steady returns.",
                })}
              </p>

            </div>

          {bannerSlides.length > 1 && (
            <div className="mt-7 flex items-center justify-center gap-2">
              {bannerSlides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Banner slide ${index + 1}`}
                  aria-current={index === bannerSlideIndex}
                  onClick={() => {
                    if (index === bannerSlideIndex) return;
                    setBannerSlideDirection(index > bannerSlideIndex ? 1 : -1);
                    setBannerSlideIndex(index);
                  }}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    index === bannerSlideIndex
                      ? "w-7 bg-emerald-300 shadow-sm"
                      : "w-2.5 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>
      <section id="project-list" className="order-2 bg-slate-50 pt-10 pb-12 sm:pt-12">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {/* Header Title & Showing Count above Search */}
          <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              {/* <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/80 px-3 py-1 text-xs font-bold text-emerald-900 mb-1.5">
                <Building2 className="h-3.5 w-3.5 text-emerald-600" />
                {t({ bn: "সক্রিয় বাণিজ্যিক প্রকল্পসমূহ", en: "Active Commercial Projects" })}
              </div> */}
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                {t({ bn: "উপলব্ধ সকল প্রজেক্ট তালিকা", en: "All Available Projects" })}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {t({
                  bn: "আপনার পছন্দ অনুযায়ী ফিল্টার করে লাভজনক প্রজেক্ট বেছে নিন এবং সরাসরি শেয়ার ক্রয় করুন।",
                  en: "Filter by category or location to discover high-yield commercial assets and invest instantly.",
                })}
              </p>
            </div>

            {/* Total / Showing Count Badge */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 shadow-xs text-xs font-semibold text-slate-700 w-fit shrink-0">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>
                {loading && ownerPublished.length === 0
                  ? t({
                      bn: "প্রজেক্ট লোড হচ্ছে...",
                      en: "Loading projects...",
                    })
                  : t({
                      bn: `মোট ${num(totalProjects || filtered.length)} টির মধ্যে ${num(filtered.length)} টি প্রদর্শিত হচ্ছে`,
                      en: `Showing ${filtered.length} of ${totalProjects || filtered.length} projects`,
                    })}
              </span>
            </div>
          </div>

          {/* Compact Filter Bar */}
          <div className="flex flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-xs sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={t({
                  bn: "প্রজেক্ট বা স্থান খুঁজুন...",
                  en: "Search project or location...",
                })}
                className="h-10 w-full rounded-xl border border-transparent bg-slate-50 pl-10 pr-3 text-xs sm:text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:shrink-0">
              <div className="relative min-w-0 sm:min-w-[180px]">
                <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-8 text-xs sm:text-sm font-medium text-slate-700 outline-none transition hover:bg-slate-100/70 focus:border-emerald-500 focus:bg-white"
                >
                  <option value="all">
                    {t({ bn: "সব ক্যাটাগরি", en: "All categories" })}
                  </option>
                  {categories.slice(1).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <ChevronRight className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rotate-90 text-slate-400" />
              </div>

              <div className="relative min-w-0 sm:min-w-[170px]">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-3.5 pr-8 text-xs sm:text-sm font-medium text-slate-700 outline-none transition hover:bg-slate-100/70 focus:border-emerald-500 focus:bg-white"
                >
                  <option value="featured">
                    {t({ bn: "ফিচার্ড", en: "Featured" })}
                  </option>
                  <option value="price-low">
                    {t({ bn: "কম শেয়ার মূল্য", en: "Lowest share price" })}
                  </option>
                  <option value="return-high">
                    {t({ bn: "বেশি সম্ভাব্য রিটার্ন", en: "Highest return" })}
                  </option>
                  <option value="availability">
                    {t({ bn: "বেশি উপলব্ধ শেয়ার", en: "Most available shares" })}
                  </option>
                </select>
                <ChevronRight className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rotate-90 text-slate-400" />
              </div>

              <Link
                href="/projects/create"
                className="col-span-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-600 shrink-0"
              >
                <PlusCircle className="h-4 w-4" />
                {t({ bn: "সাবমিট প্রজেক্ট", en: "Submit a Project" })}
              </Link>
            </div>
          </div>

          {/* All Projects Section Heading & Grid */}
          <div className="mt-6 border-t border-slate-200 pt-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center rounded-full bg-sky-100/80 px-2.5 py-0.5 text-[11px] font-bold text-sky-800">
                  {t({ bn: "প্রজেক্ট", en: "Projects" })}
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                  {t({ bn: "সকল প্রজেক্টসমূহ", en: "All Projects" })}
                </h2>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                {num(filtered.length)} {t({ bn: "টি প্রজেক্ট", en: "Projects" })}
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {loading && ownerPublished.length === 0 ? (
              Array.from({ length: pageSize }).map((_, idx) => (
                <div
                  key={`skeleton-${idx}`}
                  className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm animate-pulse"
                >
                  <div className="h-52 w-full bg-slate-200" />
                  <div className="p-6 space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="h-3.5 w-3.5 rounded-full bg-slate-200" />
                      <div className="h-3 w-28 bg-slate-200 rounded" />
                    </div>
                    <div className="h-6 w-3/4 bg-slate-200 rounded-md" />
                    <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-3">
                      <div className="space-y-1">
                        <div className="h-2.5 w-12 bg-slate-200 rounded" />
                        <div className="h-4 w-16 bg-slate-200 rounded" />
                      </div>
                      <div className="space-y-1">
                        <div className="h-2.5 w-10 bg-slate-200 rounded" />
                        <div className="h-4 w-12 bg-slate-200 rounded" />
                      </div>
                      <div className="space-y-1">
                        <div className="h-2.5 w-14 bg-slate-200 rounded" />
                        <div className="h-4 w-10 bg-slate-200 rounded" />
                      </div>
                    </div>
                    <div className="h-11 w-full bg-slate-200 rounded-2xl" />
                  </div>
                </div>
              ))
            ) : filtered.length === 0 ? (
              <div className="col-span-full rounded-[28px] border border-dashed border-slate-300 bg-white py-16 text-center">
                <Building2 className="mx-auto h-10 w-10 text-slate-300 mb-3" />
                <p className="font-bold text-slate-700">
                  {t({
                    bn: "কোনো প্রজেক্ট পাওয়া যায়নি",
                    en: "No projects found",
                  })}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {t({
                    bn: "অনুগ্রহ করে অন্য কিওয়ার্ড বা ফিল্টার চেষ্টা করুন",
                    en: "Please try another keyword or filter",
                  })}
                </p>
                {(query || category !== "all") && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setCategory("all");
                      setCurrentPage(1);
                    }}
                    className="mt-4 inline-flex items-center gap-1 rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                  >
                    {t({ bn: "ফিল্টার সরান", en: "Clear filters" })}
                  </button>
                )}
              </div>
            ) : null}
            {displayedProjects.map((project, idx) => {
                const percent = Math.round(
                  (project.soldShares / project.totalShares) * 100,
                );
                const resolvedImage = failedImages[project.id]
                  ? getProjectDefaultImage(project.category.en, idx)
                  : project.image;
                return (
                  <ImageTintedCard
                    key={project.id}
                    imageUrl={resolvedImage}
                    seed={project.id || idx}
                    className="overflow-hidden rounded-lg border shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <div className="relative h-36 overflow-hidden bg-slate-100">
                      <ProjectCardImageSlider
                        images={
                          Array.isArray((project as any).images) && (project as any).images.length > 0
                            ? ((project as any).images as string[])
                            : [resolvedImage]
                        }
                        alt={t(project.name)}
                        fallback={getProjectDefaultImage(project.category.en, idx)}
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {t(project.category)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setSharingProject({
                            id: project.id,
                            name: t(project.name),
                            location: t(project.location),
                          });
                        }}
                        title={t({ bn: "প্রজেক্ট শেয়ার করুন", en: "Share project" })}
                        className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/90 backdrop-blur-md text-slate-700 hover:bg-white hover:text-emerald-600 shadow-sm transition cursor-pointer"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="p-4">
                      <p className="flex items-center gap-1 text-[11px] text-slate-500 line-clamp-1">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{t(project.location)}</span>
                      </p>
                      <h2 className="mt-1 text-base font-bold text-slate-900 line-clamp-1">
                        {t(project.name)}
                      </h2>
                      <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-lg bg-slate-50/90 p-2 text-center">
                        <div>
                          <p className="text-[10px] text-slate-400">
                            {t({ bn: "শেয়ার মূল্য", en: "Share price" })}
                          </p>
                          <p className="mt-0.5 text-xs font-bold text-slate-900 truncate">
                            {taka(project.pricePerShare, true)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400">
                            {t({ bn: "রিটার্ন", en: "Return" })}
                          </p>
                          <p className="mt-0.5 text-xs font-bold text-emerald-600">
                            {num(project.returnRate)}%
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400">
                            {t({ bn: "মেয়াদ", en: "Duration" })}
                          </p>
                          <p className="mt-0.5 text-[11px] font-bold text-slate-900 whitespace-nowrap">
                            {t(project.duration).split(" - ")[0]}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-500">
                            {t({ bn: "মোট", en: "Total" })}: {num(project.totalShares)} •{" "}
                            <span className="font-semibold text-emerald-600">
                              {t({ bn: "এভেইলেবল", en: "Avail." })}:{" "}
                              {num(Math.max(0, project.totalShares - project.soldShares))}
                            </span>
                          </span>
                          <span className="font-bold text-slate-700">
                            {percent}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-500"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                      <div className="mt-3.5">
                        <Link
                          href={`/projects/${project.id}`}
                          className="flex w-full items-center justify-between rounded-lg bg-ink-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-600"
                        >
                          {t({ bn: "বিস্তারিত দেখুন", en: "View details" })}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </ImageTintedCard>
                );
              })}
            </div>
          </div>
          {!loading && listingTotalPages > 1 && (
            <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row">
              <p className="text-sm text-slate-500">
                {t({
                  bn: `মোট ${hasFilter ? filtered.length : totalProjects}টি প্রজেক্ট • পৃষ্ঠা ${currentPage}/${listingTotalPages}`,
                  en: `${hasFilter ? filtered.length : totalProjects} projects • Page ${currentPage} of ${listingTotalPages}`,
                })}
              </p>
              <nav
                className="flex items-center gap-2"
                aria-label={t({
                  bn: "প্রজেক্ট পেজিনেশন",
                  en: "Project pagination",
                })}
              >
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={currentPage === 1 || loading}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  {t({ bn: "আগে", en: "Previous" })}
                </button>
                {Array.from(
                  { length: listingTotalPages },
                  (_, index) => index + 1,
                ).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    disabled={loading}
                    aria-current={page === currentPage ? "page" : undefined}
                    className={`h-10 min-w-10 rounded-xl px-3 text-sm font-semibold transition ${
                      page === currentPage
                        ? "bg-ink-950 text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.min(listingTotalPages, page + 1))
                  }
                  disabled={currentPage === listingTotalPages || loading}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {t({ bn: "পরবর্তী", en: "Next" })}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </nav>
            </div>
          )}
        </div>
      </section>

      {/* Share Project Modal */}
      <ShareProjectModal
        open={!!sharingProject}
        onClose={() => setSharingProject(null)}
        project={sharingProject}
      />
    </div>
  );
}
