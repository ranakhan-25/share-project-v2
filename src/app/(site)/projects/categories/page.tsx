"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Building2, Layers, Loader2, Search } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { getProjectDefaultImage } from "@/lib/project-defaults";
import { getPublicCategories } from "@/lib/share-project-api";

export default function ProjectCategoriesPage() {
  const { t, num } = useLang();
  const [categories, setCategories] = useState<
    Array<{ id: number; name: string; code: string; coverImageUrl?: string | null; defaultImageUrl?: string | null }>
  >([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5002").replace(/\/+$/, "");
    setLoading(true);
    void Promise.all([
      getPublicCategories().catch(() => []),
      fetch(`${apiBase}/realbizpro/api/v1/share-project/public/projects?page=1&limit=100`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([catRows, projPayload]) => {
        if (!active) return;
        setCategories(Array.isArray(catRows) ? catRows : []);
        const inner = projPayload?.data?.data ? projPayload.data : projPayload?.data || projPayload || {};
        const rows = Array.isArray(inner?.rows) ? inner.rows : Array.isArray(inner?.data) ? inner.data : Array.isArray(inner) ? inner : [];
        setProjects(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [categories, search]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-sky-50/40 pt-24 pb-20 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200/70 bg-white p-6 shadow-xs">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-sky-600 px-3.5 py-1 text-[11px] font-bold text-white shadow-2xs">
              <Layers className="h-3.5 w-3.5" />
              {t({ bn: "বিজনেস ক্যাটাগরি", en: "Business Categories" })} ({num(categories.length)})
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {t({ bn: "ক্যাটাগরি অনুযায়ী শেয়ার প্রজেক্ট", en: "Browse Projects by Category" })}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              {t({
                bn: "আপনার পছন্দের সেক্টর বেছে নিন এবং ওই ক্যাটাগরির সকল লাইভ প্রজেক্ট দেখুন।",
                en: "Select a business sector to explore all live share projects in that category.",
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t({ bn: "ক্যাটাগরি খুঁজুন...", en: "Search category..." })}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs font-medium outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <Link
              href="/organizations"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Building2 className="h-3.5 w-3.5 text-emerald-600" />
              {t({ bn: "অর্গানাইজেশন দেখুন", en: "Organizations" })}
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="mt-10 flex justify-center py-12">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            {t({ bn: "কোনো ক্যাটাগরি পাওয়া যায়নি।", en: "No categories found." })}
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((cat) => {
              const count = projects.filter(
                (p) => String(p.category?.name || p.category || "").toLowerCase() === cat.name.toLowerCase(),
              ).length;
              const cardImg = cat.defaultImageUrl || cat.coverImageUrl || getProjectDefaultImage(cat.name);
              return (
                <Link
                  key={cat.id || cat.name}
                  href={`/projects/category/${encodeURIComponent(cat.name)}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                >
                  <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                    <img
                      src={cardImg}
                      alt={cat.name}
                      onError={(e) => {
                        e.currentTarget.src = getProjectDefaultImage(cat.name);
                      }}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      {num(count)} {t({ bn: "প্রজেক্ট", en: "Projects" })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3.5">
                    <p className="truncate text-sm font-extrabold text-slate-900 group-hover:text-emerald-700">
                      {cat.name}
                    </p>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
