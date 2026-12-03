"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Building2, FolderKanban, Users } from "lucide-react";
import { useLang } from "@/lib/i18n";
import {
  getPublicTopOrganizations,
  type TopOrganizationSummary,
} from "@/lib/share-project-api";
import { useLandingSectionColors } from "@/lib/use-landing-colors";

export function TopOrganizationsSection() {
  const { t, num } = useLang();
  const sectionColors = useLandingSectionColors();
  const [orgs, setOrgs] = useState<TopOrganizationSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void getPublicTopOrganizations()
      .then((rows) => {
        if (active) setOrgs(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (active) setOrgs([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!loading && orgs.length === 0) return null;

  return (
    <section className="bg-white py-5 sm:py-7">
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div
          className="rounded-3xl border border-slate-100 px-5 py-8 sm:px-8 sm:py-10"
          style={{ backgroundColor: sectionColors.topOrganizations }}
        >
        <div className="mb-8 text-center">
          <div>
            
            <h2 className="mt-2.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {t({ bn: "টপ ", en: "Top " })}
              <span className="text-emerald-600">{t({ bn: "অর্গানাইজেশনস", en: "Organizations" })}</span>
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {t({
                bn: "সবচেয়ে বেশি প্রজেক্ট পাবলিশ করা অর্গানাইজেশনগুলোর চ্যানেল দেখুন এবং ফলো করে নতুন প্রজেক্টের নোটিফিকেশন পান।",
                en: "Explore top organizations ranked by published projects. Follow channels to get notified on new launches.",
              })}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            ))}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {orgs.map((org, idx) => (
              <Link
                key={org.ownerId}
                href={`/organizations/${org.ownerId}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div
                  className="relative h-24 w-full bg-gradient-to-r from-emerald-700 via-teal-600 to-slate-800 bg-cover bg-center"
                  style={org.coverUrl ? { backgroundImage: `url(${org.coverUrl})` } : undefined}
                >
                  <span className="absolute left-3 top-3 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                    #{idx + 1} Top Org
                  </span>
                </div>

                <div className="px-4 pb-4">
                  <div className="relative z-10 -mt-8 mb-2.5 flex items-end justify-between">
                    <img
                      src={org.logoUrl || "/image/logo.jpeg"}
                      alt={org.organizationName}
                      onError={(e) => {
                        e.currentTarget.src = "/image/logo.jpeg";
                      }}
                      className="h-14 w-14 rounded-full border-4 border-white bg-white object-cover shadow-sm"
                    />
                    <span className="rounded-full bg-gradient-to-r from-indigo-600 to-sky-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-2xs">
                      {num(org.publishedCount)} {t({ bn: "প্রজেক্ট", en: "Projects" })}
                    </span>
                  </div>

                  <h3 className="truncate text-base font-bold text-slate-900 group-hover:text-emerald-700 transition">
                    {org.organizationName}
                  </h3>
                  <p className="truncate text-xs text-slate-500 mt-0.5">
                    {org.businessType || "Organization"}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {num(org.followerCount)} {t({ bn: "ফলোয়ার", en: "Followers" })}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-600 group-hover:translate-x-0.5 transition">
                      Channel
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
