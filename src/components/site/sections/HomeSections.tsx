"use client";

import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Award,
  Banknote,
  BarChart3,
  Building2,
  LineChart,
  MapPin,
  PieChart,
  Quote,
  Repeat2,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  UserPlus,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLang, type Bi } from "@/lib/i18n";
import { Reveal } from "@/components/ui/Reveal";
import { ImageTintedCard } from "@/components/ui/ImageTintedCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CountUp } from "@/components/ui/CountUp";
import { ShareProjectModal } from "@/components/share/ShareProjectModal";
import { getProjectDefaultImage } from "@/lib/project-defaults";

/* ─────────────── 1. How it works ─────────────── */
export function HowItWorks() {
  const { t } = useLang();
  const steps: { icon: typeof UserPlus; title: Bi; text: Bi }[] = [
    {
      icon: UserPlus,
      title: { bn: "অ্যাকাউন্ট খুলুন", en: "Create account" },
      text: {
        bn: "মাত্র কয়েক মিনিটে পরিচয় যাচাই করে আপনার শেয়ারহোল্ডার প্রোফাইল তৈরি করুন।",
        en: "Verify your identity and set up your shareholder profile in minutes.",
      },
    },
    {
      icon: Building2,
      title: { bn: "প্রজেক্ট বাছাই করুন", en: "Pick a project" },
      text: {
        bn: "লোকেশন, শেয়ার মূল্য ও প্রত্যাশিত রিটার্ন দেখে আপনার পছন্দের প্রজেক্ট নির্বাচন করুন।",
        en: "Compare location, share price and expected return, then choose your project.",
      },
    },
    {
      icon: PieChart,
      title: { bn: "শেয়ার নিন", en: "Get shares" },
      text: {
        bn: "এককালীন বা কিস্তিতে শেয়ার কিনুন — প্রতিটি শেয়ারের জন্য ডিজিটাল সার্টিফিকেট পাবেন।",
        en: "Buy outright or in instalments — every share comes with a digital certificate.",
      },
    },
    {
      icon: Banknote,
      title: { bn: "রিটার্ন ট্র্যাক করুন", en: "Track returns" },
      text: {
        bn: "ড্যাশবোর্ডে কালেকশন, পয়েন্ট ও রিপোর্ট দেখুন এবং সময়মতো রিটার্ন বুঝে নিন।",
        en: "Follow collections, points and reports on your dashboard and receive returns on time.",
      },
    },
  ];
  return (
    <section className="relative overflow-hidden bg-white py-10 sm:py-24">
      <div className="bg-grid-light absolute inset-0" />
      <div className="relative mx-auto w-full px-2 sm:px-3">
        <SectionHeading
          eyebrow={{ bn: "কীভাবে কাজ করে", en: "How it works" }}
          title={{
            bn: "চার ধাপেই শুরু হোক আপনার শেয়ার যাত্রা",
            en: "Your share journey in four simple steps",
          }}
          subtitle={{
            bn: "জটিল কাগজপত্র ছাড়াই, সম্পূর্ণ ডিজিটাল প্রক্রিয়ায়।",
            en: "No heavy paperwork — a completely digital process.",
          }}
        />

        <div className="relative mt-20 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* connecting line */}
          <div className="absolute left-0 right-0 top-9 hidden h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent lg:block" />
          {steps.map((s, i) => (
            <Reveal key={i} delay={i * 0.12}>
              <div className="group relative h-full rounded-lg border border-slate-200 bg-white p-7 pt-14 shadow-sm transition duration-500 hover:-translate-y-2 hover:border-emerald-300 hover:shadow-2xl hover:shadow-emerald-500/10">
                <div className="absolute -top-0 left-7 -translate-y-1/2">
                  <div className="relative grid h-[72px] w-[72px] place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-sky-500 text-white shadow-lg shadow-emerald-500/30 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110">
                    <s.icon className="h-8 w-8" />
                  </div>
                </div>
                <span className="absolute right-6 top-5 text-5xl font-black text-slate-100 transition group-hover:text-emerald-100">
                  0{i + 1}
                </span>
                <h3 className="text-xl font-bold text-slate-900">
                  {t(s.title)}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                  {t(s.text)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────── 2. Featured projects ─────────────── */
/* ─────────────── 2. Featured projects ─────────────── */

type FeaturedProject = {
  id: string;
  name: string;
  location: string;
  category: string;
  thumbnail: string;
  images: string[];
  pricePerShare: number;
  expectedAnnualReturn: number;
  totalShares: number;
  soldShares?: number;
  availableShares?: number;
};

function ProjectCardImageSlider({
  images,
  alt,
  fallback,
}: {
  images: string[];
  alt: string;
  fallback: string;
}) {
  const list = images.length > 0 ? images : [fallback];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (list.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % list.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [list.length]);

  if (list.length <= 1) {
    return (
      <img
        src={list[0]}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        onError={(e) => {
          e.currentTarget.src = fallback;
        }}
      />
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <AnimatePresence mode="sync" initial={false}>
        <motion.img
          key={`${index}-${list[index]}`}
          src={list[index]}
          alt={alt}
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "-100%" }}
          transition={{ duration: 0.55, ease: "easeInOut" }}
          onError={(e) => {
            e.currentTarget.src = fallback;
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>
      <div className="pointer-events-none absolute bottom-2 left-2.5 z-10 flex items-center gap-1">
        {list.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? "w-3.5 bg-white shadow-xs" : "w-1.5 bg-white/55"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function FeaturedProjects() {
  const { t, taka, num } = useLang();

  const [projects, setProjects] = useState<FeaturedProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [sharingProject, setSharingProject] = useState<{ id: string; name: string; location?: string } | null>(null);

  useEffect(() => {
    const API_BASE =
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      "http://localhost:5002";

    let cancelled = false;

    const extractImageSrc = (img: any): string => {
      if (!img) return "";
      if (typeof img === "string") {
        const trimmed = img.trim();
        return trimmed.startsWith("/") ? `${API_BASE}${trimmed}` : trimmed;
      }
      if (typeof img === "object") {
        const raw = img.url || img.secure_url || img.location || "";
        if (typeof raw === "string") {
          const trimmed = raw.trim();
          return trimmed.startsWith("/") ? `${API_BASE}${trimmed}` : trimmed;
        }
      }
      return "";
    };

    const getProjectImages = (p: Record<string, any>): string[] => {
      const candidates: any[] = [
        p.thumbnail,
        p.thumbnailUrl,
        p.imageUrl,
        p.image,
        p.coverImage,
        p.featuredImage,
        p.projectImage,
        p.bannerImage,
        p.media,
        ...(Array.isArray(p.images) ? p.images : []),
        ...(Array.isArray(p.galleryImages) ? p.galleryImages : []),
      ];
      const unique: string[] = [];
      for (const c of candidates) {
        const resolved = extractImageSrc(c);
        if (resolved && !unique.includes(resolved)) {
          unique.push(resolved);
        }
      }
      return unique;
    };

    const fetchProjects = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `/api/backend/share-project/public/projects?page=1&limit=8`,
        );

        if (!response.ok) {
          if (!cancelled) setProjects([]);
          return;
        }

        const payload = await response.json();

        if (cancelled) return;

        const root =
          payload && typeof payload === "object"
            ? payload
            : {};

        const data = Array.isArray(root.data)
          ? root.data
          : Array.isArray(root.data?.data)
            ? root.data.data
            : Array.isArray(root.projects)
              ? root.projects
              : [];

        const rows: FeaturedProject[] = data
          .map((p: Record<string, any>, idx: number) => {
            const cat = String(
              typeof p.category === "object"
                ? p.category?.name || ""
                : p.category || "",
            );
            const imgs = getProjectImages(p);
            const fallback = getProjectDefaultImage(cat, idx);
            return {
              id: String(p.uuid || p.id || ""),
              name: String(p.name || p.title || ""),
              location: String(p.location || p.address || ""),
              category: cat,
              thumbnail: imgs[0] || fallback,
              images: imgs.length > 0 ? imgs : [fallback],
              pricePerShare: Number(p.pricePerShare || 0),
              expectedAnnualReturn: Number(
                p.expectedAnnualReturn || 0,
              ),
              totalShares: Number(p.totalShares || 0),
              soldShares: Number(p.soldShares ?? p.bookedShares ?? 0),
              availableShares: Number(
                p.availableShares ??
                  Math.max(0, Number(p.totalShares || 0) - Number(p.soldShares ?? p.bookedShares ?? 0)),
              ),
            };
          })
          .filter((p: FeaturedProject) => p.id && p.name)
          .slice(0, 8);

        // console.log("Featured Projects:", rows);

        setProjects(rows);
      } catch {
        if (!cancelled) {
          setProjects([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProjects();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="bg-slate-50 py-10">
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">

        {/* Section Heading */}
        <div className="text-center">
          <SectionHeading
            align="center"
            singleLine
            eyebrow={{
              bn: "ফিচার্ড প্রজেক্ট",
              en: "Featured projects",
            }}
            title={{
              bn: "যেসব প্রজেক্টে এখন শেয়ার পাওয়া যাচ্ছে",
              en: "Projects with shares available now",
            }}
          />
        </div>

        {/* Projects Grid — 4 per row on desktop, 8 latest projects total */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {/* Loading Skeleton */}
          {loading &&
            Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-[290px] animate-pulse rounded-lg border border-slate-200 bg-slate-200/60"
              />
            ))}

          {/* Project Cards */}
          {!loading &&
            projects.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.12}>
                <ImageTintedCard
                  imageUrl={p.thumbnail || getProjectDefaultImage(p.category, i)}
                  seed={p.id || i}
                  className="group overflow-hidden rounded-lg border shadow-sm transition duration-500 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-slate-900/10"
                >

                  {/* Project Thumbnail */}
                  <div className="relative h-32 overflow-hidden bg-slate-200">
                    <ProjectCardImageSlider
                      images={p.images}
                      alt={p.name}
                      fallback={getProjectDefaultImage(p.category, i)}
                    />

                    {/* Category */}
                    {p.category && (
                      <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-800 backdrop-blur shadow-xs">
                        {p.category}
                      </span>
                    )}

                    {/* Share Button on Image */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setSharingProject({
                          id: p.id,
                          name: p.name,
                          location: p.location,
                        });
                      }}
                      title={t({ bn: "প্রজেক্ট শেয়ার করুন", en: "Share project" })}
                      className="absolute right-2.5 top-2.5 z-10 grid h-7.5 w-7.5 place-items-center rounded-full bg-white/90 backdrop-blur-md text-slate-700 hover:bg-white hover:text-emerald-600 shadow-sm transition cursor-pointer"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </button>

                    {/* Annual Return */}
                    {p.expectedAnnualReturn > 0 && (
                      <span className="absolute right-2.5 bottom-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-emerald-500/95 backdrop-blur-xs px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
                        <Sparkles className="h-3 w-3" />
                        {num(p.expectedAnnualReturn)}%{" "}
                        {t({
                          bn: "রিটার্ন",
                          en: "return",
                        })}
                      </span>
                    )}
                  </div>

                  {/* Project Information */}
                  <div className="p-3.5">
                    <h3 className="text-base font-bold text-slate-900 line-clamp-1">
                      {p.name}
                    </h3>

                    {p.location && (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 line-clamp-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {p.location}
                      </p>
                    )}

                    {/* Price & Shares */}
                    <div className="mt-2.5 flex items-end justify-between">
                      <div>
                        <p className="text-[11px] text-slate-500">
                          {t({
                            bn: "প্রতি শেয়ার",
                            en: "Per share",
                          })}
                        </p>

                        <p className="text-lg font-bold text-slate-900">
                          {taka(p.pricePerShare)}
                        </p>
                      </div>

                      {p.totalShares > 0 && (
                        <p className="text-xs font-semibold text-emerald-600 text-right">
                          {num(p.totalShares)}{" "}
                          {t({
                            bn: "শেয়ার",
                            en: "shares",
                          })}
                          <span className="block text-[11px] font-medium text-slate-500">
                            {t({ bn: "এভেইলেবল", en: "Available" })}:{" "}
                            {num(
                              p.availableShares ??
                                Math.max(0, p.totalShares - (p.soldShares || 0)),
                            )}
                          </span>
                        </p>
                      )}
                    </div>

                    {/* View Details Button */}
                    <div className="mt-2.5">
                      <Link
                        href={`/projects/${p.id}`}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-800 transition hover:border-emerald-600 hover:bg-emerald-600 hover:text-white"
                      >
                        {t({
                          bn: "বিস্তারিত দেখুন",
                          en: "View details",
                        })}
                      </Link>
                    </div>
                  </div>
                </ImageTintedCard>
              </Reveal>
            ))}

          {/* Empty State */}
          {!loading && projects.length === 0 && (
            <div className="col-span-full rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center">
              <p className="font-bold text-slate-700">
                {t({
                  bn: "এখনো কোনো প্রজেক্ট প্রকাশিত হয়নি।",
                  en: "No projects published yet.",
                })}
              </p>

              <Link
                href="/projects"
                className="mt-4 inline-block text-sm font-semibold text-emerald-600"
              >
                {t({
                  bn: "সব প্রজেক্ট দেখুন",
                  en: "Browse all projects",
                })}
              </Link>
            </div>
          )}
        </div>

        <Reveal className="mt-10 flex justify-center">
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            {t({
              bn: "সব প্রজেক্ট দেখুন",
              en: "View all projects",
            })}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>

      {/* Share Project Modal */}
      <ShareProjectModal
        open={!!sharingProject}
        onClose={() => setSharingProject(null)}
        project={sharingProject}
      />
    </section>
  );
}

/* ─────────────── 3. Benefits bento ─────────────── */
export function BenefitsBento() {
  const { t } = useLang();
  return (
    <section className="relative overflow-hidden bg-ink-950 py-10 sm:py-20 text-white ">
      <div className="absolute left-1/2 top-0 h-96 w-[56rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[110px]" />
      <div className="relative mx-auto w-full px-2 sm:px-3">
        <SectionHeading
          dark
          eyebrow={{ bn: "কেন Share Project", en: "Why Share Project" }}
          title={{
            bn: "শেয়ার মালিকানা হোক সহজ, স্বচ্ছ ও নিরাপদ",
            en: "Share ownership — simple, transparent, secure",
          }}
        />

        <div className="mt-16 grid auto-rows-[minmax(220px,auto)] gap-5 md:grid-cols-6">
          {/* big transparent reporting tile */}
          <Reveal className="md:col-span-4">
            <div className="glass relative h-full overflow-hidden rounded-lg p-8">
              <BarChart3 className="h-7 w-7 text-emerald-300" />
              <h3 className="mt-4 text-2xl font-bold">
                {t({
                  bn: "রিয়েল-টাইম স্বচ্ছ রিপোর্ট",
                  en: "Real-time transparent reports",
                })}
              </h3>
              <p className="mt-2 max-w-md text-white/60">
                {t({
                  bn: "শেয়ার কালেকশন, বকেয়া, পয়েন্ট ও পেনাল্টি — সব রিপোর্ট আপনার হাতের মুঠোয়।",
                  en: "Share collection, dues, points and penalties — every report at your fingertips.",
                })}
              </p>
              <div className="absolute bottom-0 right-6 flex h-36 items-end gap-2.5">
                {[40, 62, 48, 80, 66, 100, 84, 120].map((h, i) => (
                  <motion.span
                    key={i}
                    initial={{ height: 0 }}
                    whileInView={{ height: h }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.9,
                      delay: 0.1 * i,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="w-6 rounded-t-lg bg-gradient-to-t from-emerald-500/30 to-emerald-300"
                  />
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="md:col-span-2">
            <div className="relative h-full overflow-hidden rounded-lg bg-gradient-to-br from-emerald-400 to-sky-500 p-8 text-ink-950">
              <ShieldCheck className="h-7 w-7" />
              <h3 className="mt-4 text-2xl font-bold">
                {t({ bn: "নিরাপদ লেনদেন", en: "Secure payments" })}
              </h3>
              <p className="mt-2 text-ink-900/75">
                {t({
                  bn: "এনক্রিপটেড সেশন ও যাচাইকৃত অ্যাক্সেস।",
                  en: "Encrypted sessions and verified access.",
                })}
              </p>
              <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full border-[18px] border-white/25" />
              <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full border-[18px] border-white/15" />
            </div>
          </Reveal>

          <Reveal delay={0.05} className="md:col-span-2">
            <div className="glass h-full rounded-lg p-8">
              <Repeat2 className="h-7 w-7 text-sky-300" />
              <h3 className="mt-4 text-xl font-bold">
                {t({ bn: "সহজ শেয়ার ট্রান্সফার", en: "Easy share transfer" })}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                {t({
                  bn: "প্রয়োজনে শেয়ার অন্যের নামে স্থানান্তর করুন, কাগজপত্র ছাড়াই।",
                  en: "Transfer shares to another holder when needed — paperless.",
                })}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="md:col-span-2">
            <div className="glass h-full rounded-lg p-8">
              <Award className="h-7 w-7 text-gold-400" />
              <h3 className="mt-4 text-xl font-bold">
                {t({ bn: "পয়েন্ট ও রিওয়ার্ড", en: "Points & rewards" })}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                {t({
                  bn: "সময়মতো কিস্তি পরিশোধে পয়েন্ট জমান, বাড়ান আপনার সুবিধা।",
                  en: "Earn points for on-time instalments and unlock more benefits.",
                })}
              </p>
              <p className="mt-5 text-3xl font-bold text-gold-300">
                <CountUp to={2480} />{" "}
                <span className="text-sm font-medium text-white/40">pts</span>
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.15} className="md:col-span-2">
            <div className="glass h-full rounded-lg p-8">
              <LineChart className="h-7 w-7 text-emerald-300" />
              <h3 className="mt-4 text-xl font-bold">
                {t({ bn: "ছোট অংকে শুরু", en: "Start small" })}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                {t({
                  bn: "একটি মাত্র শেয়ার দিয়েই শুরু করুন এবং ধীরে ধীরে পোর্টফোলিও বড় করুন।",
                  en: "Begin with a single share and grow your portfolio steadily.",
                })}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ─────────────── 4. Returns calculator ─────────────── */
export function ReturnsCalculator() {
  const { t, taka, num } = useLang();
  const SHARE_PRICE = 25000;
  const [shares, setShares] = useState(20);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(5);

  const { invested, projected, series } = useMemo(() => {
    const invested = shares * SHARE_PRICE;
    const series = Array.from(
      { length: years },
      (_, i) => invested * Math.pow(1 + rate / 100, i + 1),
    );
    return {
      invested,
      projected: series[series.length - 1] ?? invested,
      series,
    };
  }, [shares, rate, years]);
  const max = Math.max(...series, 1);

  const Slider = ({
    label,
    value,
    min,
    max: mx,
    onChange,
    display,
  }: {
    label: Bi;
    value: number;
    min: number;
    max: number;
    onChange: (n: number) => void;
    display: string;
  }) => (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-600">{t(label)}</span>
        <span className="rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-700">
          {display}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={mx}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right,#10b981 ${((value - min) / (mx - min)) * 100}%,#e2e8f0 0)`,
        }}
        className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full accent-emerald-500"
      />
    </div>
  );

  return (
    <section className="relative overflow-hidden bg-white py-10 sm:py-24">
      <div className="absolute -right-40 top-20 h-96 w-96 rounded-full bg-sky-100 blur-3xl" />
      <div className="absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-emerald-100 blur-3xl" />
      <div className="relative mx-auto w-full px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={{ bn: "রিটার্ন ক্যালকুলেটর", en: "Returns calculator" }}
          title={{
            bn: "আপনার শেয়ার কতদূর যেতে পারে?",
            en: "How far can your shares go?",
          }}
          subtitle={{
            bn: "স্লাইডার টেনে দেখুন আনুমানিক ভবিষ্যৎ মূল্য।",
            en: "Drag the sliders to see an estimated future value.",
          }}
        />

        <Reveal className="mt-14">
          <div className="grid overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl shadow-slate-900/5 lg:grid-cols-2">
            <div className="space-y-8 p-8 sm:p-12">
              <Slider
                label={{ bn: "শেয়ার সংখ্যা", en: "Number of shares" }}
                value={shares}
                min={1}
                max={100}
                onChange={setShares}
                display={num(shares)}
              />
              <Slider
                label={{
                  bn: "বার্ষিক রিটার্ন (আনুমানিক)",
                  en: "Annual return (estimated)",
                }}
                value={rate}
                min={5}
                max={25}
                onChange={setRate}
                display={`${num(rate)}%`}
              />
              <Slider
                label={{ bn: "মেয়াদ (বছর)", en: "Duration (years)" }}
                value={years}
                min={1}
                max={10}
                onChange={setYears}
                display={`${num(years)} ${t({ bn: "বছর", en: "yrs" })}`}
              />
              <p className="rounded-2xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-500">
                {t({
                  bn: "প্রতি শেয়ারের মূল্য ৳২৫,০০০ ধরা হয়েছে। এটি কেবল একটি আনুমানিক হিসাব; প্রকৃত রিটার্ন নিশ্চিত নয়।",
                  en: "Assumes ৳25,000 per share. This is an estimate only; actual returns are not guaranteed.",
                })}
              </p>
            </div>

            <div className="relative overflow-hidden bg-ink-950 p-8 text-white sm:p-12">
              <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/25 blur-[80px]" />
              <p className="relative text-sm text-white/50">
                {t({
                  bn: "আনুমানিক ভবিষ্যৎ মূল্য",
                  en: "Estimated future value",
                })}
              </p>
              <motion.p
                key={projected}
                initial={{ opacity: 0.4, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl"
              >
                <span className="text-gradient">
                  {taka(Math.round(projected))}
                </span>
              </motion.p>
              <div className="relative mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                  <p className="text-xs text-white/50">
                    {t({ bn: "মোট বিনিয়োগ", en: "Invested" })}
                  </p>
                  <p className="mt-1 text-lg font-bold">{taka(invested)}</p>
                </div>
                <div className="rounded-2xl bg-emerald-400/10 p-4 ring-1 ring-emerald-400/30">
                  <p className="text-xs text-emerald-200/70">
                    {t({ bn: "আনুমানিক লাভ", en: "Est. gain" })}
                  </p>
                  <p className="mt-1 text-lg font-bold text-emerald-300">
                    +{taka(Math.round(projected - invested))}
                  </p>
                </div>
              </div>

              <div className="relative mt-8 flex h-40 items-end gap-2">
                {series.map((v, i) => (
                  <div
                    key={i}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                  >
                    <motion.div
                      layout
                      animate={{ height: `${(v / max) * 100}%` }}
                      transition={{
                        type: "spring",
                        stiffness: 160,
                        damping: 22,
                      }}
                      className="w-full rounded-t-lg bg-gradient-to-t from-emerald-500/40 to-emerald-300"
                    />
                    <span className="text-[10px] text-white/40">
                      {num(i + 1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─────────────── 5. Testimonials + CTA ─────────────── */
export function TestimonialsCta() {
  const { t } = useLang();
  const items = [
    {
      name: { bn: "রাকিবুল ইসলাম", en: "Rakibul Islam" },
      role: { bn: "ব্যবসায়ী, ঢাকা", en: "Businessman, Dhaka" },
      text: {
        bn: "প্রতিটি কিস্তির হিসাব ড্যাশবোর্ডে পরিষ্কার দেখতে পারি। এই স্বচ্ছতাই আমাকে সবচেয়ে বেশি আস্থা দিয়েছে।",
        en: "I can see every instalment clearly on the dashboard. That transparency gives me the most confidence.",
      },
      g: "from-emerald-400 to-teal-500",
    },
    {
      name: { bn: "সাবরিনা আহমেদ", en: "Sabrina Ahmed" },
      role: { bn: "ব্যাংকার, চট্টগ্রাম", en: "Banker, Chattogram" },
      text: {
        bn: "ছোট অংকে শুরু করে এখন আমার তিনটি প্রজেক্টে শেয়ার আছে। রিপোর্টগুলো সত্যিই পেশাদার।",
        en: "I started small and now hold shares in three projects. The reports are truly professional.",
      },
      g: "from-sky-400 to-indigo-500",
    },
    {
      name: { bn: "তানভীর হোসেন", en: "Tanvir Hossain" },
      role: { bn: "প্রবাসী বিনিয়োগকারী", en: "Expat investor" },
      text: {
        bn: "দেশের বাইরে থেকেও পুরো পোর্টফোলিও নিয়ন্ত্রণে রাখতে পারি — বাংলা ইন্টারফেসটা বড় সুবিধা।",
        en: "I manage my whole portfolio from abroad — the Bangla interface is a big plus.",
      },
      g: "from-amber-300 to-orange-500",
    },
  ];
  return (
    <section className="bg-slate-50 py-10 sm:py-20">
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={{ bn: "শেয়ারহোল্ডারদের কথা", en: "Shareholder stories" }}
          title={{
            bn: "যাঁরা আমাদের সঙ্গে পথ চলছেন",
            en: "Voices from those walking with us",
          }}
        />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {items.map((it, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <figure className="relative h-full rounded-lg border border-slate-200 bg-white p-8 shadow-sm transition duration-500 hover:-translate-y-1.5 hover:shadow-xl">
                <Quote className="absolute right-7 top-7 h-9 w-9 text-emerald-100" />
                <div className="flex gap-0.5 text-gold-500">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-5 text-[15px] leading-relaxed text-slate-700">
                  “{t(it.text)}”
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3">
                  <span
                    className={`h-11 w-11 rounded-full bg-gradient-to-br ${it.g}`}
                  />
                  <span>
                    <b className="block text-sm text-slate-900">{t(it.name)}</b>
                    <span className="text-xs text-slate-500">{t(it.role)}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        {/* CTA */}
        <Reveal className="mt-24">
          <div className="relative overflow-hidden rounded-lg bg-ink-950 px-8 py-16 text-center text-white sm:px-16 sm:py-20">
            <div className="bg-grid absolute inset-0 opacity-60" />
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 8, repeat: Infinity }}
              className="absolute left-1/2 top-0 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-500/40 to-sky-500/40 blur-[90px]"
            />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">
                {t({
                  bn: "আজই আপনার প্রথম শেয়ার নিন",
                  en: "Take your first share today",
                })}
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-white/60">
                {t({
                  bn: "লগইন করুন এবং আপনার ড্যাশবোর্ডে শেয়ার পোর্টফোলিও গড়ে তুলুন।",
                  en: "Log in and start building your share portfolio on your dashboard.",
                })}
              </p>
              <div className="mt-9 flex flex-wrap justify-center gap-4">
                <Link
                  href="/login"
                  className="group inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-[15px] font-semibold text-ink-950 transition hover:scale-105"
                >
                  {t({ bn: "লগইন করুন", en: "Login now" })}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/contact"
                  className="rounded-full px-8 py-4 text-[15px] font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/10"
                >
                  {t({ bn: "আমাদের সাথে কথা বলুন", en: "Talk to us" })}
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
