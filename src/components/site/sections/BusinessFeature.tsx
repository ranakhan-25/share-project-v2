"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Check, ArrowRight } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useLandingSectionColors } from "@/lib/use-landing-colors";
import { Reveal, MotionButton } from "@/components/ui/Reveal";

export function BusinessFeature() {
  const { t } = useLang();
  const sectionColors = useLandingSectionColors();

  const features = [
    {
      bn: "স্বয়ংক্রিয়ভাবে প্রতিটি এজেন্টের কাজ এবং লিড অ্যাসাইন করুন",
      en: "Assign and track leads across every agent automatically",
    },
    {
      bn: "একটি ইনভেন্টরিতে ফাইল, জমি এবং বুকিং পরিচালনা করুন",
      en: "Manage files, land, and bookings in one inventory",
    },
    {
      bn: "স্প্রেডশিট ছাড়াই ইনভয়েস এবং পেমেন্ট ট্র্যাক করুন",
      en: "Generate invoices and track payments without spreadsheets",
    },
    {
      bn: "এক নজরে টিম পারফরম্যান্স এবং পাইপলাইনের স্বাস্থ্য দেখুন",
      en: "See team performance and pipeline health at a glance",
    },
  ];

  return (
    <section
      className="w-full py-4 sm:py-6 sm:pb-10"
      style={{ backgroundColor: sectionColors.businessFeature }}
    >
      <div className="mx-auto grid w-full items-start gap-14 px-4 sm:px-6 lg:px-8 lg:grid-cols-2">
        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, x: -14 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="font-serif text-6xl italic tracking-tight text-[#C8A265] sm:text-7xl">
            {t({ bn: "ব্যবসা", en: "Business" })}
          </h2>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-slate-600">
            {t({
              bn: "প্রথম ধাপ থেকে শেষ হ্যান্ডওভার পর্যন্ত, আপনার পুরো দলকে একটি শেয়ার্ড সিস্টেম দিন—বিক্রয়, বিলিং এবং রিপোর্টিংয়ের জন্য। আর পাঁচটি ভিন্ন টুল ব্যবহার করে জটিলতা বাড়ানোর দরকার নেই।",
              en: "From the first lead to the final handover, give your entire team one shared system for sales, billing, and reporting — no more juggling five different tools.",
            })}
          </p>

          <ul className="mt-8 space-y-4">
            {features.map((item, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-start gap-3 text-slate-700"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  strokeWidth={3}
                />
                <span className="text-sm">{t(item)}</span>
              </motion.li>
            ))}
          </ul>

          {/* 🎯 বাটনটি rounded-full করা হয়েছে এবং শ্যাডো যোগ করা হয়েছে */}
          <MotionButton delay={0.08} className="mt-10 inline-block">
          <button className="flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:scale-[1.02] hover:bg-emerald-700 active:scale-95">
            {t({ bn: "ফ্রি ট্রায়াল শুরু করুন", en: "Start Free Trial" })}
            <ArrowRight className="h-4 w-4" />
          </button>
          </MotionButton>
        </motion.div>

        {/* Right Image */}
        <motion.div
          initial={{ opacity: 0, x: 14, scale: 0.98 }}
          whileInView={{ opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          {/* মেইন ড্যাশবোর্ড ইমেজ */}
          <div className="relative overflow-hidden rounded-lg bg-white shadow-xl shadow-black/5 ring-1 ring-black/5">
            <Image
              src="/image/images8.jpg" // আপনার ইমেজের পাথ দিন
              alt="Dashboard"
              width={800}
              height={500}
              className="w-full object-cover"
            />
          </div>

          {/* ছোট ওভারল্যাপিং ইমেজ (ঐচ্ছিক) */}
          <Reveal variant="zoom" duration={0.7} delay={0.08} className="absolute -bottom-6 -left-6 h-32 w-48 overflow-hidden rounded-lg border-4 border-white shadow-lg shadow-black/10 sm:h-40 sm:w-64">
            <Image
              src="/image/images7.jpg" // আপনার ইমেজের পাথ দিন
              alt="Team member"
              fill
              className="object-cover"
            />
          </Reveal>
        </motion.div>
      </div>
    </section>
  );
}
