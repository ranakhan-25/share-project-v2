"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { useLang } from "@/lib/i18n";

const audiences = [
  {
    image: "/image/filed1.jpg",
    alt: { bn: "শহরের আধুনিক বাণিজ্যিক ভবন", en: "Modern city buildings" },
    title: { bn: "অংশীদারদের জন্য", en: "For partners" },
    description: {
      bn: "আমাদের সঙ্গে যুক্ত হয়ে নতুন বিনিয়োগের সুযোগ তৈরি করুন এবং একসঙ্গে এগিয়ে চলুন।",
      en: "Build new investment opportunities with us and grow together.",
    },
    href: "/contact",
  },
  {
    image: "/image/images8.jpg",
    alt: { bn: "আধুনিক আবাসিক প্রপার্টি", en: "Modern residential property" },
    title: { bn: "গ্রাহকদের জন্য", en: "For customers" },
    description: {
      bn: "যাচাইকৃত প্রজেক্ট দেখুন এবং আপনার পছন্দ অনুযায়ী বিনিয়োগের সুযোগ বেছে নিন।",
      en: "Explore verified projects and find investment opportunities that suit you.",
    },
    href: "/projects",
  },
];

export function PartnerAudienceSection() {
  const { t } = useLang();

  return (
    <section className="bg-[#f5f5f4] py-8 sm:py-10">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:px-8">
        <motion.div
          initial={{ opacity: 0, x: -48 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-lg lg:self-center"
        >
          <h2 className="text-5xl font-medium leading-[0.98] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
            {t({
              bn: "আমাদের অংশীদার হিসেবে যোগ দিন",
              en: "Join us as a partner",
            })}
          </h2>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
            {t({
              bn: "আমাদের মালিকানার উদ্যোগে যুক্ত হোন। অংশীদার হিসেবে নতুন সুযোগ তৈরি করুন, অথবা গ্রাহক হিসেবে বেছে নিন যাচাইকৃত প্রজেক্ট।",
              en: "Grow with our ownership community. Create new opportunities as a partner or explore verified projects as a customer.",
            })}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {audiences.map((audience, index) => (
            <motion.div
              key={audience.href}
              initial={{ opacity: 0, y: 40, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              whileHover={{ y: -6, scale: 1.02 }}
              transition={{ duration: 1, delay: index * 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={`h-[400px] sm:h-[440px] lg:h-[480px] ${index === 1 ? "lg:mt-9" : ""}`}
            >
              <Link
                href={audience.href}
                className="group relative block h-full overflow-hidden rounded-xl bg-slate-300 shadow-sm"
              >
                <Image
                  src={audience.image}
                  alt={t(audience.alt)}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" />
                <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white ring-1 ring-white/30 backdrop-blur transition group-hover:bg-white group-hover:text-slate-900">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                  <h3 className="text-2xl font-semibold leading-tight">
                    {t(audience.title)}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/85">
                    {t(audience.description)}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
