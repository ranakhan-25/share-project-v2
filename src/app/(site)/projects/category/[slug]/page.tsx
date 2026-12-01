"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Coins,
  Leaf,
  MapPin,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { getProjectDefaultImage } from "@/lib/project-defaults";
import { getPublicCategories } from "@/lib/share-project-api";
import { ImageTintedCard } from "@/components/ui/ImageTintedCard";

function categoryTheme(catName: string) {
  const lower = catName.toLowerCase();
  if (lower.includes("hotel") || lower.includes("resort")) {
    return {
      badge: "bg-amber-50 text-amber-800 border-amber-200",
      accent: "from-amber-500 to-orange-500",
      cardBorder: "hover:border-amber-300",
      icon: <Sparkles className="h-4 w-4 text-amber-600" />,
      tag: "Hospitality & Resort",
    };
  }
  if (lower.includes("agro") || lower.includes("farm") || lower.includes("dairy")) {
    return {
      badge: "bg-lime-50 text-lime-800 border-lime-200",
      accent: "from-lime-600 to-emerald-600",
      cardBorder: "hover:border-lime-300",
      icon: <Leaf className="h-4 w-4 text-lime-600" />,
      tag: "Agri & Food Asset",
    };
  }
  if (lower.includes("tech") || lower.includes("energy") || lower.includes("it")) {
    return {
      badge: "bg-sky-50 text-sky-800 border-sky-200",
      accent: "from-sky-500 to-indigo-600",
      cardBorder: "hover:border-sky-300",
      icon: <TrendingUp className="h-4 w-4 text-sky-600" />,
      tag: "Tech & Clean Energy",
    };
  }
  return {
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    accent: "from-emerald-600 to-teal-600",
    cardBorder: "hover:border-emerald-300",
    icon: <Building2 className="h-4 w-4 text-emerald-600" />,
    tag: "Commercial Asset",
  };
}

export default function CategoryProjectsPage() {
  const params = useParams<{ slug: string }>();
  const categoryName = decodeURIComponent(String(params.slug || ""));
  const { t, taka, num } = useLang();

  const [projects, setProjects] = useState<any[]>([]);
  const [catMeta, setCatMeta] = useState<{
    coverImageUrl?: string | null;
    defaultImageUrl?: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    void getPublicCategories()
      .then((cats) => {
        const match = (cats || []).find(
          (c) =>
            c.name.toLowerCase() === categoryName.toLowerCase() ||
            c.code.toLowerCase() === categoryName.toLowerCase()
        );
        if (match) setCatMeta(match);
      })
      .catch(() => {});
  }, [categoryName]);

  useEffect(() => {
    const hostname =
      typeof window !== "undefined" && window.location.hostname
        ? window.location.hostname
        : "localhost";
    let API_BASE =
      process.env.NEXT_PUBLIC_API_BASE_URL || `http://${hostname}:5002`;
    if (API_BASE.includes("localhost") && hostname !== "localhost") {
      API_BASE = API_BASE.replace("localhost", hostname);
    }

    setLoading(true);
    fetch(`${API_BASE}/realbizpro/api/v1/share-project/public/projects?page=1&limit=100`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        const root = payload?.data || payload;
        const rows = Array.isArray(root?.data) ? root.data : Array.isArray(root) ? root : [];
        const filtered = rows.filter(
          (p: any) =>
            String(p?.category?.name || "").toLowerCase() === categoryName.toLowerCase()
        );
        setProjects(
          filtered.map((p: any) => {
            let thumb = String(p.thumbnailUrl || "");
            if (thumb && thumb.startsWith("/")) thumb = `${API_BASE}${thumb}`;
            return { ...p, thumbnailUrl: thumb };
          })
        );
      })
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [categoryName]);

  const theme = categoryTheme(categoryName);

  const visibleProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        String(p.name || "").toLowerCase().includes(q) ||
        String(p.location || "").toLowerCase().includes(q)
    );
  }, [projects, search]);

  return (
    <main className="min-h-screen bg-slate-50 pb-20 pt-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Link
          href="/projects"
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {t({ bn: "সকল প্রজেক্টে ফিরে যান", en: "Back to All Projects" })}
        </Link>

        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-xs mb-8">
          {/* Full-Wide Category Cover Photo */}
          <div
            className={`relative h-48 sm:h-64 w-full bg-gradient-to-r ${theme.accent} bg-cover bg-center`}
            style={
              catMeta?.coverImageUrl
                ? { backgroundImage: `url(${catMeta.coverImageUrl})` }
                : undefined
            }
          >
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-900/20 to-transparent" />
          </div>

          <div className="p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {catMeta?.defaultImageUrl && (
                <img
                  src={catMeta.defaultImageUrl}
                  alt={categoryName}
                  className="-mt-14 relative z-10 h-20 w-20 rounded-2xl border-4 border-white bg-white object-cover shadow-md"
                />
              )}
              <div>
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${theme.badge}`}>
                  {theme.icon}
                  {theme.tag}
                </span>
                <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {categoryName}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  {t({
                    bn: `${categoryName} ক্যাটাগরির সকল অনুমোদিত ও লাইভ প্রজেক্ট।`,
                    en: `All verified live projects filtered under ${categoryName}.`,
                  })}
                </p>
              </div>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search in this category..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            ))}
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-14 text-center">
            <Coins className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-600">
              {t({
                bn: "এই ক্যাটাগরিতে এখনো কোনো পাবলিশড প্রজেক্ট পাওয়া যায়নি।",
                en: "No published projects found in this category yet.",
              })}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((p) => {
              const imgUrl = p.thumbnailUrl || getProjectDefaultImage(categoryName);
              return (
                <Link
                  key={p.uuid}
                  href={`/projects/${p.uuid}`}
                  className="group block rounded-2xl transition hover:-translate-y-0.5"
                >
                  <ImageTintedCard
                    imageUrl={imgUrl}
                    seed={p.uuid}
                    className={`h-full overflow-hidden rounded-2xl border shadow-xs transition hover:shadow-md ${theme.cardBorder}`}
                  >
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                    <img
                      src={imgUrl}
                      alt={p.name}
                      onError={(e) => {
                        e.currentTarget.src = getProjectDefaultImage(categoryName);
                      }}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-xs ${theme.badge}`}>
                      {categoryName}
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {p.location || "Bangladesh"}
                    </p>
                    <h3 className="mt-1.5 text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition">
                      {p.name}
                    </h3>
                    {Number(p.approxSizeSqFt || 0) > 0 && (
                      <p className="mt-1 text-xs font-medium text-slate-500">
                        Approx. Size: {num(Number(p.approxSizeSqFt))} sq.ft
                      </p>
                    )}
                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                      <div>
                        <p className="text-[10px] text-slate-400">Share Price</p>
                        <p className="text-xs font-bold text-slate-900">{taka(Number(p.pricePerShare || 0))}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">Return</p>
                        <p className="text-xs font-bold text-emerald-600">{p.expectedAnnualReturn || 0}%</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">Avail / Total</p>
                        <p className="text-xs font-bold text-slate-900">
                          {num(Number(p.availableShares ?? Math.max(0, Number(p.totalShares || 0) - Number(p.soldShares ?? p.bookedShares ?? 0))))} / {num(Number(p.totalShares || 0))}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs font-bold text-emerald-700">
                      <span>View Details &amp; Invest</span>
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </div>
                  </div>
                  </ImageTintedCard>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
