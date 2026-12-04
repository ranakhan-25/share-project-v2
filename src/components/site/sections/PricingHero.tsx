"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Check, Gem, Sparkles } from "lucide-react";
import { useLang } from "@/lib/i18n";

const benefits = [
  { bn: "প্রজেক্ট ফেভারিটে রাখুন", en: "Save projects to favorites" },
  { bn: "বিভিন্ন প্রজেক্ট তুলনা করুন", en: "Compare different projects" },
  { bn: "ভিউ ও আগ্রহের আপডেট দেখুন", en: "Track project views and interest" },
];

export function PricingHero() {
  const { t } = useLang();

  return (
    <section className="relative isolate overflow-hidden bg-slate-50 pb-12 pt-24 text-slate-950 sm:pb-16 sm:pt-28">
      <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-emerald-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-blue-200/50 blur-3xl" />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-8">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <nav className="mb-6 flex items-center gap-2 text-sm text-slate-500">
            <Link href="/" className="transition hover:text-emerald-700">
              {t({ bn: "হোম", en: "Home" })}
            </Link>
            <ArrowRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-emerald-700">
              {t({ bn: "প্রাইসিং", en: "Pricing" })}
            </span>
          </nav>

          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-emerald-700 shadow-sm">
            <Sparkles className="h-4 w-4" />
            {t({ bn: "প্রিমিয়াম প্যাকেজ", en: "Premium plans" })}
          </span>

          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-6xl">
            {t({ bn: "স্বচ্ছ ও সাশ্রয়ী", en: "Simple & transparent" })}{" "}
            <span className="text-emerald-700">
              {t({ bn: "প্যাকেজ প্ল্যান", en: "pricing plans" })}
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {t({
              bn: "আপনার প্রয়োজন অনুযায়ী প্যাকেজ বেছে নিন—ফেভারিট, প্রজেক্ট তুলনা এবং ভিউয়ার ট্র্যাকিং সুবিধা উপভোগ করুন।",
              en: "Choose a plan that fits your needs, with favorites, project comparison, and viewer-tracking features.",
            })}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12, ease: "easeOut" }}
          className="relative"
        >
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-emerald-300/50 to-blue-300/50 blur-xl" />
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1F3E83] via-[#18376f] to-emerald-900 p-7 text-white shadow-2xl shadow-blue-950/20 sm:p-9">
            <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[24px] border-white/5" />
            <div className="absolute -bottom-28 -left-10 h-64 w-64 rounded-full border-[28px] border-emerald-300/10" />
            <div className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                <Gem className="h-6 w-6 text-emerald-300" />
              </div>
              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-emerald-200">
                {t({ bn: "স্মার্ট বিনিয়োগের জন্য", en: "For smarter investing" })}
              </p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                {t({ bn: "আপনার সুবিধা, এক জায়গায়", en: "Your essentials, all in one place" })}
              </h2>
              <ul className="mt-6 space-y-4">
                {benefits.map((benefit) => (
                  <li key={benefit.en} className="flex items-center gap-3 text-sm text-white/85 sm:text-base">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                      <Check className="h-4 w-4" />
                    </span>
                    {t(benefit)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
