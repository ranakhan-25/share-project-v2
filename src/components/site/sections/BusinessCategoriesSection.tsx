"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Building2 } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getProjectDefaultImage } from "@/lib/project-defaults";
import { getPublicCategories } from "@/lib/share-project-api";
import { useLandingSectionColors } from "@/lib/use-landing-colors";
import { Reveal, MotionButton } from "@/components/ui/Reveal";

const CATEGORY_CARD_HOVER_SHADOWS = [
  "hover:shadow-[0_6px_22px_rgba(56,189,248,0.2)]",
  "hover:shadow-[0_6px_22px_rgba(251,191,36,0.2)]",
  "hover:shadow-[0_6px_22px_rgba(16,185,129,0.18)]",
  "hover:shadow-[0_6px_22px_rgba(167,139,250,0.2)]",
  "hover:shadow-[0_6px_22px_rgba(244,114,182,0.2)]",
];

export function BusinessCategoriesSection() {
  const { t, num } = useLang();
  const sectionColors = useLandingSectionColors();
  const [categories, setCategories] = useState<
    Array<{ id: number; name: string; code: string; coverImageUrl?: string | null; defaultImageUrl?: string | null }>
  >([]);
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    let active = true;
    void Promise.all([
      getPublicCategories().catch(() => []),
      fetch(`/api/backend/share-project/public/projects?page=1&limit=100`)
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
    <section
      className="w-full pt-4 pb-3 sm:py-10"
      style={{ backgroundColor: sectionColors.businessCategories }}
    >
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <Reveal variant="up" duration={2} className="text-center">
          <SectionHeading
            align="center"
            eyebrow={{
              bn: "বিজনেস ক্যাটাগরি",
              en: "Business categories",
            }}
            title={{
              bn: "বিজনেস ক্যাটাগরি অনুযায়ী দেখুন",
              en: "Browse by business category",
            }}
          />
        </Reveal>

        <div className="mt-3.5 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {categories.map((cat, index) => {
            const count = projects.filter(
              (p) => String(p.category?.name || p.category || "").toLowerCase() === cat.name.toLowerCase(),
            ).length;
            const cardImg = cat.defaultImageUrl || cat.coverImageUrl || getProjectDefaultImage(cat.name);
            return (
              <Reveal
                key={cat.id || cat.name}
                variant={index % 2 === 0 ? "left" : "right"}
                duration={1}
                delay={(index % 5) * 0.2}
                className="h-full"
              >
                <motion.div
                initial={{ opacity: 0, y: 40, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.25 }}
                transition={{ duration: 1, delay: index * 0.2, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="h-full"
              >
                <Link
                  href={`/projects/category/${encodeURIComponent(cat.name)}`}
                  className={`group block h-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs transition duration-300 hover:border-emerald-300 ${CATEGORY_CARD_HOVER_SHADOWS[index % CATEGORY_CARD_HOVER_SHADOWS.length]}`}
                >
                  <div className="relative h-32 w-full overflow-hidden bg-slate-100 sm:h-36">
                    <img
                      src={cardImg}
                      alt={cat.name}
                      onError={(e) => {
                        e.currentTarget.src = getProjectDefaultImage(cat.name);
                      }}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      {t({ bn: "মোট প্রজেক্ট:", en: "Total Projects:" })} {num(count)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-4">
                    <p className="truncate text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                      {cat.name}
                    </p>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                  </div>
                </Link>
              </motion.div>
              </Reveal>
            );
          })}
        </div>

        <MotionButton delay={0.2} className="mt-4 flex justify-center">
          <Link
            href="/organizations"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            <Building2 className="h-4 w-4" />
            {t({ bn: "অর্গানাইজেশন অনুযায়ী প্রজেক্ট", en: "Organization Wise Project" })}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </MotionButton>
      </div>
    </section>
  );
}
