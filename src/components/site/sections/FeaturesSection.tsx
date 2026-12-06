"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { Gem, User, ArrowRight, PieChart, FileCheck, TrendingUp, ShieldCheck } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Reveal } from "@/components/ui/Reveal";
import { useLandingSectionColors } from "@/lib/use-landing-colors";

// ডেমো ডাটা - শেয়ার প্রজেক্টের জন্য আপডেট করা হয়েছে
const FEATURES_DAILY = [
  {
    icon: <PieChart className="h-6 w-6 text-emerald-600" />,
    title: { bn: "সহজ শেয়ার ক্রয়", en: "Easy Share Purchase" },
    desc: {
      bn: "খুব অল্প পরিমাণ অর্থ দিয়ে যেকোনো প্রজেক্টের শেয়ার কিনুন। কোনো লুকানো চার্জ নেই, সম্পূর্ণ স্বচ্ছ প্রক্রিয়া।",
      en: "Buy shares in any project with a very small amount. No hidden charges, completely transparent process.",
    },
  },
  {
    icon: <FileCheck className="h-6 w-6 text-emerald-600" />,
    title: { bn: "স্বয়ংক্রিয় কিস্তি ও রিপোর্ট", en: "Automated Instalments & Reports" },
    desc: {
      bn: "শেয়ার কেনার পর কিস্তি পরিশোধ থেকে শুরু করে প্রতিদিনের লাভ-ক্ষতির রিপোর্ট—সবকিছু ট্র্যাক করুন এক ড্যাশবোর্ডে।",
      en: "From paying instalments to tracking daily profit-loss reports — manage everything in one dashboard.",
    },
  },
];

const FEATURES_SMART = [
  {
    icon: <TrendingUp className="h-6 w-6 text-emerald-600" />,
    title: { bn: "রিয়েল-টাইম রিটার্ন", en: "Real-time Returns" },
    desc: {
      bn: "আপনার বিনিয়োগকৃত প্রজেক্টের অগ্রগতি এবং সম্ভাব্য রিটার্ন রিয়েল-টাইমে পর্যবেক্ষণ করুন।",
      en: "Monitor the progress and potential returns of your invested projects in real-time.",
    },
  },
  {
    icon: <ShieldCheck className="h-6 w-6 text-emerald-600" />,
    title: { bn: "লিগ্যাল ও ভেরিফাইড প্রজেক্ট", en: "Legal & Verified Projects" },
    desc: {
      bn: "আমরা শুধুমাত্র লিগ্যালি ভেরিফাইড এবং নিরাপদ প্রজেক্টেই শেয়ার বিনিয়োগের সুযোগ দিই।",
      en: "We only offer share investment opportunities in legally verified and secure projects.",
    },
  },
];

export function ShareProjectFeatures() {
  const { t } = useLang();
  const sectionColors = useLandingSectionColors();
  const [activeTab, setActiveTab] = useState<"daily" | "smart">("daily");

  const activeFeatures = activeTab === "daily" ? FEATURES_DAILY : FEATURES_SMART;

  return (
    <section
      className="relative w-full overflow-hidden py-2 text-ink-950 sm:pb-3 sm:pt-10"
      style={{ backgroundColor: sectionColors.features }}
    >
      {/* Designed background: the admin-set features colour stays as the
          base; layered emerald/lime glows, a fine dot pattern and soft
          outline rings sit on top so the section reads as designed
          rather than a flat colour. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 85% 8%, rgba(16,185,129,0.18), transparent 42%), radial-gradient(circle at 6% 92%, rgba(190,242,100,0.40), transparent 46%), radial-gradient(circle at 50% 0%, rgba(255,255,255,0.60), transparent 55%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: "radial-gradient(rgba(5,150,105,0.16) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[28px] border-emerald-500/10" />
        <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full border-[36px] border-lime-400/25" />
        <div className="absolute right-[12%] top-10 hidden h-3 w-3 rotate-45 bg-emerald-500/25 lg:block" />
        <div className="absolute bottom-16 left-[6%] hidden h-2.5 w-2.5 rotate-45 bg-lime-500/30 lg:block" />
      </div>
      <div className="relative mx-auto w-full px-4 sm:px-6 lg:px-8">
        
        {/* Top Heading */}
        <div className="flex flex-col items-center text-center">
          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-4xl lg:whitespace-nowrap"
          >
            {t({
              bn: "শেয়ার বিনিয়োগে সফল হতে ",
              en: "Everything You Need to ",
            })}
            <span className="text-emerald-600">
              {t({
                bn: "যা যা প্রয়োজন",
                en: "Master Share Investing",
              })}
            </span>
          </motion.h2>
        </div>

        {/* Toggle Switch */}
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 flex justify-center sm:mt-4"
        >
          <div className="inline-flex items-center rounded-full bg-black/[0.04] p-1.5 ring-1 ring-black/10">
            <button
              onClick={() => setActiveTab("daily")}
              className={`flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all ${
                activeTab === "daily"
                  ? "bg-white text-ink-950 shadow-sm ring-1 ring-black/5"
                  : "text-ink-950/60 hover:text-ink-950"
              }`}
            >
              <Gem className="h-4 w-4" />
              {t({ bn: "নতুন বিনিয়োগকারী", en: "New Investor" })}
            </button>
            <button
              onClick={() => setActiveTab("smart")}
              className={`flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all ${
                activeTab === "smart"
                  ? "bg-white text-ink-950 shadow-sm ring-1 ring-black/5"
                  : "text-ink-950/60 hover:text-ink-950"
              }`}
            >
              <User className="h-4 w-4" />
              {t({ bn: "স্মার্ট বিনিয়োগকারী", en: "Smart Investor" })}
            </button>
          </div>
        </motion.div>

        {/* Main Content Grid */}
        <div className="mt-4 grid grid-cols-1 gap-6 sm:mt-5 lg:grid-cols-[1fr_1fr]">
          
          {/* Left Side: Image Card */}
          <motion.div
            initial={{ opacity: 0, x: -14, scale: 0.98 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex min-h-[400px] flex-col justify-end overflow-hidden rounded-lg bg-slate-200 p-8 shadow-sm"
          >
            <Image
              src="/image/agro1.jpg" // আপনার ইমেজের পাথ দিন
              alt="People investing"
              fill
              className="object-cover"
            />
            {/* Overlay Gradient - ছবি ও টেক্সট আলাদা করার জন্য */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            
            <div className="relative z-10 flex items-end justify-between gap-4">
              <p className="max-w-[280px] text-sm leading-relaxed text-white/90">
                {t({
                  bn: "ছোট অংকে প্রজেক্টের মালিকানা নিন। শেয়ার কেনা থেকে কিস্তি, রিপোর্ট ও রিটার্ন — সবকিছু স্বচ্ছভাবে ট্র্যাক করুন এক ড্যাশবোর্ডে।",
                  en: "Take ownership in real projects with small amounts. Track everything from share purchase to instalments, reports and returns — transparently, in one dashboard.",
                })}
              </p>
              <button className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#d1f366] px-6 py-3 text-sm font-semibold text-ink-950 transition hover:scale-105 active:scale-95">
                {t({ bn: "শেয়ার কিনুন", en: "Buy Shares" })}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>

          {/* Right Side: Features List & Bottom Card */}
          <motion.div
            initial={{ opacity: 0, x: 14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6"
          >
            
            {/* Feature Cards (Lime Green) */}
            <div className="flex flex-col gap-3 rounded-lg bg-[#d1f366] p-2">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col gap-2"
                >
                  {activeFeatures.map((feature, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-4 rounded-lg bg-transparent p-6 transition hover:bg-black/5"
                    >
                      {/* আইকন ব্যাকগ্রাউন্ড সাদা করা হয়েছে */}
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                        {feature.icon}
                      </div>
                      <div>
                        <h4 className="font-semibold text-ink-950">
                          {t(feature.title)}
                        </h4>
                        <p className="mt-1 text-sm leading-relaxed text-ink-950/70">
                          {t(feature.desc)}
                        </p>
                      </div>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Card - এখন হালকা ধূসর বা সাদা শ্যাডো যুক্ত */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-1 flex-col justify-center rounded-lg bg-slate-50 p-8 ring-1 ring-black/5 shadow-sm"
            >
              <p className="text-sm leading-relaxed text-ink-950/70">
                {t({
                  bn: "মালিকানার মাধ্যমে আপনার বিনিয়োগ সম্পূর্ণ ডিজিটাল এবং স্বচ্ছ। প্রতিটি টাকা কোথায় যাচ্ছে এবং কতটা রিটার্ন আসছে, তা জানুন মুহূর্তেই।",
                  en: "Your investments are fully digital and transparent with Malikana. Know exactly where every penny goes and how much return is generated, instantly.",
                })}
              </p>
            </motion.div>

          </motion.div>
        </div>
      </div>
    </section>
  );
}
