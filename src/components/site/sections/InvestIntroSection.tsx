"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Globe, Heart } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { getPublicSiteSettings, getPublicStats, SITE_SETTINGS_CHANGED_EVENT } from "@/lib/share-project-api";
import { Reveal, MotionButton } from "@/components/ui/Reveal";

const CHECKLIST = [
  {
    icon: Globe,
    iconClass: "bg-teal-100 text-teal-700",
    bn: "চলুন একটি যাচাই করা প্রজেক্টে বিনিয়োগ শুরু করি",
    en: "Let's start investing in a verified project",
  },
  {
    icon: Heart,
    iconClass: "bg-purple-100 text-purple-600",
    bn: "নতুন উদ্যোগে শেয়ার কিনুন",
    en: "Buy shares in new ventures",
  },
];

export function InvestIntroSection() {
  const { t, num } = useLang();
  const [liveProjects, setLiveProjects] = useState(30);
  const [investImage, setInvestImage] = useState("/image/image3.webp");

  useEffect(() => {
    let active = true;
    const load = (force = false) => {
      void getPublicSiteSettings(force)
        .then((res) => {
          if (!active) return;
          if (typeof res?.investIntroImage === "string" && res.investIntroImage.trim()) {
            setInvestImage(res.investIntroImage);
          }
        })
        .catch(() => {});
    };
    load(false);
    const onChanged = () => load(true);
    window.addEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    return () => {
      active = false;
      window.removeEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    };
  }, []);

  useEffect(() => {
    let active = true;
    void getPublicStats()
      .then((stats) => {
        if (!active) return;
        const count = Number(stats?.liveProjects ?? 0);
        if (count > 0) setLiveProjects(count);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto w-full max-w-7xl ">
      <div className="rounded-none border-y border-slate-900/10 bg-[#F4F8FB] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
            {/* Left: image with teal badge */}
            <Reveal variant="zoom" duration={2} className="relative h-[320px] w-full sm:h-[420px] lg:h-[460px]">
              <Image
                src={investImage}
                alt={t({ bn: "বিনিয়োগকারীদের পরামর্শ", en: "Investors receiving advice" })}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="rounded-none object-cover"
                onError={(e) => {
                  e.currentTarget.src = "/image/images1.jpg";
                }}
              />
              <Reveal variant="zoom" duration={1} delay={0.4} className="absolute bottom-4 left-4 rounded-none bg-teal-700 px-4 py-3 text-white shadow-lg">
                <p className="text-2xl font-extrabold leading-none tabular-nums">
                  {num(liveProjects)}+
                </p>
                <p className="mt-1 text-xs font-semibold">
                  {t({ bn: "লাইভ ও সফল প্রজেক্ট", en: "Live & successful projects" })}
                </p>
              </Reveal>
            </Reveal>

            {/* Right: text */}
            <div>
              <Reveal variant="fade" duration={1}>
              <p className="text-sm font-semibold text-slate-600">
                {t({ bn: "মালিকানায় স্বাগতম", en: "Welcome to Malikana" })}
              </p>
              </Reveal>
              <Reveal variant="up" duration={2} delay={0.2}>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[2.5rem] lg:leading-[1.15]">
                {t({
                  bn: "বিভিন্ন প্রতিষ্ঠান ও প্রজেক্টে মালিকানার মাধ্যমে বিনিয়োগ করুন।",
                  en: "Invest in different organizations and projects through Malikana.",
                })}
              </h2>
              </Reveal>
              <Reveal variant="fade" duration={1} delay={0.4}>
              <p className="mt-4 leading-relaxed text-slate-600">
                {t({
                  bn: "মালিকানায় স্বচ্ছতা আর আস্থাই আমাদের প্রধান লক্ষ্য — যাচাই করা প্রজেক্ট, স্পষ্ট শেয়ারের দাম আর নিয়মিত রিটার্নের তথ্য এক জায়গায় পাবেন। আপনার বিনিয়োগ শুধু একটি শেয়ার কেনা নয়, এটি একটি প্রতিষ্ঠানের ভবিষ্যৎ বৃদ্ধিতে অংশ নেওয়া। প্রতিটি প্রজেক্ট যাচাই করে তালিকাভুক্ত করা হয়, যাতে আপনি নিশ্চিন্তে বিনিয়োগ করতে পারেন।",
                  en: "At Malikana, transparency and trust come first — verified projects, clear share prices and regular return updates, all in one place. Your investment is more than buying a share; it is taking part in an organization's future growth. Every project is verified before listing, so you can invest with confidence.",
                })}
              </p>
              </Reveal>

              <ul className="mt-6 space-y-3">
                {CHECKLIST.map((item, ci) => (
                  <Reveal key={item.en} variant="left" duration={1} delay={ci * 0.2}>
                  <li className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${item.iconClass}`}
                    >
                      <item.icon className="h-4 w-4" />
                    </span>
                    <span className="font-semibold text-slate-800">{t({ bn: item.bn, en: item.en })}</span>
                  </li>
                  </Reveal>
                ))}
              </ul>

              <MotionButton delay={0.6} className="mt-8 inline-block">
              <Link
                href="/projects"
                className="inline-flex items-center justify-center rounded-none bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600 sm:text-base"
              >
                {t({ bn: "এখনই বিনিয়োগ করুন", en: "Invest Now" })}
              </Link>
              </MotionButton>
            </div>
          </div>
      </div>
    </section>
  );
}
