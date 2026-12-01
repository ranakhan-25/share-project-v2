"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Building2 } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { getProjectDefaultImage } from "@/lib/project-defaults";
import { getPublicCategories } from "@/lib/share-project-api";

export function BusinessCategoriesSection() {
  const { t, num } = useLang();
  const [categories, setCategories] = useState<
    Array<{ id: number; name: string; code: string; coverImageUrl?: string | null; defaultImageUrl?: string | null }>
  >([]);
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    let active = true;
    const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5002").replace(/\/+$/, "");

    void Promise.all([
      getPublicCategories().catch(() => []),
      fetch(`${apiBase}/realbizpro/api/v1/share-project/public/projects?page=1&limit=100`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([catRows, projPayload]) => {
      if (!active) return;
      setCategories(Array.isArray(catRows) ? catRows : []);
      const inner = projPayload?.data?.data ? projPayload.data : projPayload?.data || projPayload || {};
      const rows = Array.isArray(inner?.rows) ? inner.rows : Array.isArray(inner?.data) ? inner.data : Array.isArray(inner) ? inner : [];
      setProjects(rows);
    });

    return () => {
      active = false;
    };
  }, []);

  if (categories.length === 0) return null;

  return (
    <section className="bg-white pt-10 pb-2">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                {t({ bn: "ক্যাটাগরি", en: "Categories" })}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                {t({ bn: "বিজনেস ক্যাটাগরি অনুযায়ী দেখুন", en: "Business Category Wise Projects" })}
              </h2>
            </div>
            <Link
              href="/organizations"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Building2 className="h-3.5 w-3.5 text-emerald-600" />
              {t({ bn: "অর্গানাইজেশন অনুযায়ী প্রজেক্ট", en: "Organization Wise Project" })}
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat) => {
              const count = projects.filter(
                (p) => String(p.category?.name || p.category || "").toLowerCase() === cat.name.toLowerCase(),
              ).length;
              const cardImg = cat.defaultImageUrl || cat.coverImageUrl || getProjectDefaultImage(cat.name);
              return (
                <Link
                  key={cat.id || cat.name}
                  href={`/projects/category/${encodeURIComponent(cat.name)}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-sm"
                >
                  <div className="relative h-24 w-full overflow-hidden bg-slate-100">
                    <img
                      src={cardImg}
                      alt={cat.name}
                      onError={(e) => {
                        e.currentTarget.src = getProjectDefaultImage(cat.name);
                      }}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute right-2 top-2 rounded-full bg-slate-900/75 px-2 py-0.5 text-[10px] font-bold text-white">
                      {num(count)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <p className="truncate text-xs font-bold text-slate-900 group-hover:text-emerald-700">
                      {cat.name}
                    </p>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
