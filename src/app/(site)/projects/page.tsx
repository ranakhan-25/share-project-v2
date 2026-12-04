"use client";


import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Building2,
  Coins,
  FileCheck2,
  MapPin,
  PlusCircle,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { PageHero } from "@/components/site/sections/PageHero";
import { ImageTintedCard } from "@/components/ui/ImageTintedCard";
import { ShareProjectModal } from "@/components/share/ShareProjectModal";
import {
  getPublicCategories,
  getPublicSiteSettings,
  SITE_SETTINGS_CHANGED_EVENT,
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

export default function ProjectsPage() {
  const { t, taka, num } = useLang();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");
  const [ownerPublished, setOwnerPublished] = useState<OwnerProject[]>(() => {
    return projectsPageCache.get(1)?.rows || [];
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(() => {
    return projectsPageCache.get(1)?.totalPages || 1;
  });
  const [totalProjects, setTotalProjects] = useState(() => {
    return projectsPageCache.get(1)?.total || 0;
  });
  const [loading, setLoading] = useState(() => {
    return !projectsPageCache.has(1);
  });
  const [sharingProject, setSharingProject] = useState<{ id: string; name: string; location?: string } | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [categoryMetaList, setCategoryMetaList] = useState<
    Array<{ id: number; name: string; code: string; coverImageUrl?: string | null; defaultImageUrl?: string | null }>
  >([]);
  const [projectsBannerImage, setProjectsBannerImage] = useState<string>("/image/images1.jpg");
  const pageSize = 8;
  const hasFilter = Boolean(query.trim()) || category !== "all";
  const requestPage = hasFilter ? 1 : currentPage;
  const requestLimit = hasFilter ? 100 : pageSize;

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
        if (active && res?.projectsBannerImageUrl) {
          setProjectsBannerImage(res.projectsBannerImageUrl);
        }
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
    let active = true;
    const hostname =
      typeof window !== "undefined" && window.location.hostname
        ? window.location.hostname
        : "localhost";
    let API_BASE =
      process.env.NEXT_PUBLIC_API_BASE_URL || `http://${hostname}:5002`;
    if (API_BASE.includes("localhost") && hostname !== "localhost") {
      API_BASE = API_BASE.replace("localhost", hostname);
    }

    // Instant SWR cache retrieval
    const cached = !hasFilter ? projectsPageCache.get(requestPage) : undefined;
    if (cached) {
      setOwnerPublished(cached.rows);
      setTotalProjects(cached.total);
      setTotalPages(cached.totalPages);
      setLoading(false);
    } else {
      setLoading(true);
    }

    fetch(
      `/api/backend/share-project/public/projects?page=${requestPage}&limit=${requestLimit}`,
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: unknown) => {
        if (!active) return;
        const root =
          payload && typeof payload === "object"
            ? (payload as { data?: unknown; meta?: any })
            : {};
        const inner =
          root.data && typeof root.data === "object"
            ? (root.data as {
                data?: unknown;
                meta?: { total?: number; page?: number; totalPages?: number };
              })
            : {};
        const data = Array.isArray(inner.data)
          ? inner.data
          : Array.isArray(root.data)
            ? root.data
            : [];
        const meta = inner.meta || (root as any).meta;
        const rows = (data as Record<string, unknown>[]).map((project) => {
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

        const total = Number(meta?.total ?? rows.length);
        const pages = Math.max(
          1,
          Number(
            meta?.totalPages ??
              Math.ceil(total / pageSize),
          ),
        );

        if (!hasFilter) {
          projectsPageCache.set(requestPage, {
            rows,
            total,
            totalPages: pages,
            timestamp: Date.now(),
          });
        }

        setOwnerPublished(rows);
        setTotalProjects(total);
        setTotalPages(pages);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.name === "AbortError") return;
        if (!cached) {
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
  }, [requestPage, requestLimit, hasFilter, query, category, pageSize]);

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
  const listingTotalPages = hasFilter ? filteredTotalPages : totalPages;
  const displayedProjects = hasFilter
    ? filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : filtered;

  return (
    <div className="flex flex-col">
      {/* ───────────────── HERO BANNER (Below Projects Section) ───────────────── */}
      <section className="order-2 relative isolate overflow-hidden bg-gradient-to-br from-white via-slate-50/60 to-emerald-50/40 py-10 lg:py-14 border-t border-slate-200/80">
        <div className="bg-grid absolute inset-0 -z-10 opacity-[0.1]" />
        <div className="pointer-events-none absolute -top-24 -left-24 -z-10 h-96 w-96 rounded-full bg-emerald-400/10 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-24 right-0 -z-10 h-96 w-96 rounded-full bg-sky-400/10 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
            {/* Left Side: Content & CTA */}
            <div className="lg:col-span-6">
              {/* <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1.5 text-xs font-bold text-emerald-800 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                {t({
                  bn: "১০০% যাচাইকৃত বাণিজ্যিক প্রজেক্ট",
                  en: "100% Vetted Commercial Projects",
                })}
              </div> */}

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-[1.18]">
                {t({
                  bn: "সেরা বাণিজ্যিক প্রজেক্টে ",
                  en: "Invest in Verified ",
                })}
                <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 bg-clip-text text-transparent">
                  {t({
                    bn: "নিরাপদে বিনিয়োগ করুন",
                    en: "Commercial Assets",
                  })}
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
                {t({
                  bn: "প্রতিটি প্রজেক্ট আইনি অডিট ও আর্থিক যাচাইয়ের পর লাইভ করা হয়। স্বচ্ছ হিসাব ও নিয়মিত রিটার্নের মাধ্যমে সহজেই যৌথ মালিকানায় যুক্ত হোন।",
                  en: "Every project is legally audited and financially vetted before going live. Co-own commercial assets with transparent reporting and steady returns.",
                })}
              </p>

              {/* Compact, Readable Highlights */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 max-w-xl">
                {[
                  {
                    icon: ShieldCheck,
                    text: { bn: "আইনি চুক্তি ও সুরক্ষা", en: "Legally Backed Deeds" },
                  },
                  {
                    icon: TrendingUp,
                    text: { bn: "নিয়মিত ভাড়া ও লভ্যাংশ", en: "Predictable Rental Yields" },
                  },
                  {
                    icon: Coins,
                    text: { bn: "স্বল্প পুঁজিতে শেয়ার মালিকানা", en: "Low-Entry Fractional Shares" },
                  },
                  {
                    icon: FileCheck2,
                    text: { bn: "অডিটকৃত আর্থিক রিপোর্ট", en: "Audited Financial Reports" },
                  },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-700 shadow-xs"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span>{t(item.text)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Side: Banner Image */}
            <div className="lg:col-span-6">
              <div className="relative h-[340px] sm:h-[420px] lg:h-[460px] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={projectsBannerImage}
                  alt={t({ bn: "বাণিজ্যিক প্রজেক্ট ব্যানার", en: "Commercial Projects Banner" })}
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith("/image/images1.jpg")) {
                      e.currentTarget.src = "/image/images1.jpg";
                    }
                  }}
                  className="h-full w-full object-cover"
                />

                {/* Subtle bottom summary overlay */}
                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-md backdrop-blur-md">
                  <div className="grid grid-cols-3 divide-x divide-slate-200 text-center">
                    <div>
                      <p className="text-base font-extrabold text-slate-900">
                        {loading ? "..." : totalProjects > 0 ? `${totalProjects}+` : "10+"}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {t({ bn: "লাইভ প্রজেক্ট", en: "Live Projects" })}
                      </p>
                    </div>
                    <div>
                      <p className="text-base font-extrabold text-emerald-600">১৫–২৫%</p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {t({ bn: "বার্ষিক রিটার্ন", en: "Annual ROI" })}
                      </p>
                    </div>
                    <div>
                      <p className="text-base font-extrabold text-slate-900">১০০%</p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {t({ bn: "যাচাইকৃত", en: "Audited" })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="order-1 bg-slate-50 pt-24 sm:pt-28 pb-12">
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
