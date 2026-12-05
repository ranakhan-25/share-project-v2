"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useLang, type Bi } from "@/lib/i18n";
import { Reveal } from "@/components/ui/Reveal";
import { ShieldCheck } from "lucide-react";

const benefits: {
  image: string;
  imageAlt: Bi;
  title: Bi;
  description: Bi;
  badge: "auto-invest" | "managed" | "advisor";
}[] = [
  {
    image: "/image/image1.webp",
    imageAlt: { bn: "মোবাইলে শেয়ার বিনিয়োগ", en: "Investing in shares on a phone" },
    title: { bn: "সহজ", en: "Easy" },
    description: {
      bn: "আপনার আর্থিক লক্ষ্য অনুযায়ী পছন্দের প্রজেক্টে সহজেই বিনিয়োগ করুন।",
      en: "Invest in what works for you with options tailored to your financial goals.",
    },
    badge: "auto-invest",
  },
  {
    image: "/image/image2.webp",
    imageAlt: { bn: "বিনিয়োগের জন্য বাছাই করা প্রপার্টি", en: "Curated properties for investment" },
    title: { bn: "স্মার্ট", en: "Smart" },
    description: {
      bn: "বিশেষজ্ঞদের বাছাই করা প্রপার্টি ও বিনিয়োগের সুযোগ এক জায়গায় পান।",
      en: "Access alternative investments through expertly managed strategies and curated assets.",
    },
    badge: "managed",
  },
  {
    image: "/image/image3.webp",
    imageAlt: { bn: "বিনিয়োগকারীদের পরামর্শ দিচ্ছেন", en: "Investors receiving advice" },
    title: { bn: "বিশ্বস্ত", en: "Trusted" },
    description: {
      bn: "হাজারো গ্রাহকের আস্থা এবং অভিজ্ঞ বিনিয়োগকারীদের সমর্থনে এগিয়ে যান।",
      en: "Chosen by thousands of clients and backed by leading investors and innovators.",
    },
    badge: "advisor",
  },
];

export function InvestorBenefitsSection() {
  const { t } = useLang();

  return (
    <section
      aria-label={t({ bn: "সহজ, স্মার্ট ও বিশ্বস্ত বিনিয়োগ", en: "Easy, smart and trusted investing" })}
      className="bg-white py-8 sm:py-10"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-4 sm:grid-cols-3 sm:gap-6 sm:px-6 lg:gap-10">
        {benefits.map((benefit, index) => (
          <Reveal key={benefit.badge} variant={index % 2 === 0 ? "left" : "right"} duration={1} delay={index * 0.2} y={24}>
            <article className="text-center">
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.35 }}
                transition={{ duration: 1.2, delay: index * 0.12, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -5, scale: 1.03, transition: { duration: 0.25 } }}
                className="relative mx-auto h-56 w-full max-w-[260px] sm:h-52 lg:h-60"
              >
                <motion.div
                  initial={{ opacity: 0.4, scale: 0.78 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: false, amount: 0.35 }}
                  transition={{ duration: 1.4, delay: index * 0.12 + 0.08, ease: "easeOut" }}
                  className="absolute left-1/2 top-[46%] h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-b from-sky-300 via-sky-100 to-violet-300 sm:h-40 sm:w-40 lg:h-48 lg:w-48"
                />
                <Image
                  src={benefit.image}
                  alt={t(benefit.imageAlt)}
                  fill
                  sizes="(max-width: 740px) 260px, (max-width: 1224px) 30vw, 260px"
                  className="z-10 object-contain px-2"
                />

                {benefit.badge === "auto-invest" && (
                  <div className="absolute bottom-5 right-0 z-20 rounded-lg border border-slate-100 bg-white px-3 py-2 text-left shadow-lg">
                    <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-800">
                      <span className="h-3 w-6 rounded-full bg-blue-500 p-0.5">
                        <span className="block h-2 w-2 rounded-full bg-white" />
                      </span>
                      {t({ bn: "স্বয়ংক্রিয় বিনিয়োগ", en: "Set $250 auto-invest" })}
                    </div>
                    <p className="pl-8 text-[9px] text-slate-400">
                      {t({ bn: "প্রতি সপ্তাহে", en: "Every week" })}
                    </p>
                  </div>
                )}

                {benefit.badge === "managed" && (
                  <div className="absolute bottom-1 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg border border-slate-100 bg-white px-3 py-2 text-[10px] font-semibold text-slate-700 shadow-lg">
                    <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />
                    {t({ bn: "বিশেষজ্ঞদের ব্যবস্থাপনায়", en: "Managed by experts" })}
                  </div>
                )}

                {benefit.badge === "advisor" && (
                  <div className="absolute left-0 top-5 z-20 flex items-center gap-2 rounded-lg border border-slate-100 bg-white px-3 py-2 text-[10px] font-semibold text-slate-700 shadow-lg">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    {t({ bn: "বিনিয়োগ পরামর্শক", en: "Investment Advisor" })}
                  </div>
                )}
              </motion.div>

              <Reveal variant="up" duration={1} delay={0.2}>
              <h2 className="mt-4 text-lg font-bold text-slate-800">
                {t(benefit.title)}
              </h2>
              </Reveal>
              <Reveal variant="fade" duration={1} delay={0.4}>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
                {t(benefit.description)}
              </p>
              </Reveal>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
