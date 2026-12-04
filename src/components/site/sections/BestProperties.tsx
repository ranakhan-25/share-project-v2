"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useLandingSectionColors } from "@/lib/use-landing-colors";

export function BestProperties() {
  const { t } = useLang();
  const sectionColors = useLandingSectionColors();

  const highlights = [
    {
      bn: "আইনি কাগজপত্র ও দলিল ১০০% যাচাইকৃত",
      en: "100% legally verified land & property documents",
    },
    {
      bn: "স্বল্প পুঁজিতে প্রাইম লোকেশনের প্রপার্টিতে মালিকানা",
      en: "Fractional ownership in high-demand prime locations",
    },
    {
      bn: "নিয়মিত আয় ও স্বচ্ছ লভ্যাংশ রিপোর্টিং",
      en: "Regular rental yield & transparent profit reporting",
    },
  ];

  return (
    <section
      className="w-full py-6 sm:py-10 text-ink-950"
      style={{ backgroundColor: sectionColors.bestProperties }}
    >
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-6 text-center"
        >
          <h2 className="flex flex-wrap justify-center text-center gap-x-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            <span>{t({ bn: "সেরা", en: "Best" })}</span>
            <span className="text-emerald-600">{t({ bn: "প্রপার্টিসমূহ", en: "Properties" })}</span>
          </h2>
        </motion.div>

        {/* Left Text + Right Images */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-10">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="space-y-4"
          >
            <span className="inline-flex items-center rounded-full bg-emerald-100/80 px-3 py-1 text-xs font-bold text-emerald-800">
              {t({ bn: "প্রাইম ও ভেরিফাইড অ্যাসেট", en: "Prime & Verified Assets" })}
            </span>

            <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold leading-snug text-slate-900">
              {t({
                bn: "স্বচ্ছ মালিকানায় প্রিমিয়াম প্রপার্টিতে নিরাপদ বিনিয়োগ",
                en: "Invest Safely in Premium Properties with Transparent Ownership",
              })}
            </h3>

            <p className="text-sm sm:text-base leading-relaxed text-slate-600">
              {t({
                bn: "আবাসিক অ্যাপার্টমেন্ট, বাণিজ্যিক ভবন এবং রিসোর্ট প্রজেক্ট—প্রতিটি প্রপার্টি আর্থিক ও আইনি যাচাইয়ের পর শেয়ার হিসেবে উন্মুক্ত করা হয়, যাতে আপনি নিশ্চিন্তে দীর্ঘমেয়াদি রিটার্ন পান।",
                en: "From modern apartments to commercial towers and resorts, every property is legally and financially vetted before opening for fractional share ownership.",
              })}
            </p>

            <ul className="space-y-2.5 pt-1">
              {highlights.map((item) => (
                <li key={item.en} className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{t(item)}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Link
                href="/projects"
                className="group inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
              >
                {t({ bn: "সব প্রপার্টি দেখুন", en: "Explore Properties" })}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>

          {/* Right Side Images */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="grid grid-cols-2 gap-3 sm:gap-4"
          >
            <div className="group relative h-[240px] sm:h-[320px] lg:h-[360px] w-full overflow-hidden rounded-lg bg-slate-100 shadow-sm ring-1 ring-black/5">
              <Image
                src="/image/images5.jpg"
                alt="Premium Apartment Property"
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
            </div>
            <div className="group relative h-[240px] sm:h-[320px] lg:h-[360px] w-full overflow-hidden rounded-lg bg-slate-100 shadow-sm ring-1 ring-black/5">
              <Image
                src="/image/images4.jpg"
                alt="Luxury Resort & Villa Property"
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
