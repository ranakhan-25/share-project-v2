"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { useLang } from "@/lib/i18n";

const properties = [
  {
    image: "/image/car1.jpg",
    alt: { bn: "সুইমিং পুলসহ আধুনিক বাড়ি", en: "Modern home with a swimming pool" },
    title: { bn: "প্রধান অবস্থানসমূহ", en: "Prime locations" },
    description: {
      bn: "আপনার স্বপ্নের বাড়ির জন্য বেছে নিন যাচাইকৃত ও সম্ভাবনাময় অবস্থান।",
      en: "Choose verified, high-potential locations for your dream home.",
    },
  },
  {
    image: "/image/images4.jpg",
    alt: { bn: "আধুনিক বিলাসবহুল বাড়ি", en: "Modern luxury home" },
    title: { bn: "এক্সক্লুসিভ হোম", en: "Exclusive homes" },
    description: {
      bn: "আপনার চাহিদা ও বাজেট অনুযায়ী বাছাই করা আবাসিক প্রজেক্ট দেখুন।",
      en: "Explore curated residential projects that fit your needs and budget.",
    },
  },
];

export function BuyerAudienceSection() {
  const { t } = useLang();

  return (
    <section className="bg-[#f5f5f4] py-8 sm:py-10">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {properties.map((property, index) => (
            <motion.div
              key={property.title.en}
              initial={{ opacity: 0, y: 40, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              whileHover={{ y: -6, scale: 1.02 }}
              transition={{ duration: 1, delay: index * 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={`h-[360px] sm:h-[400px] lg:h-[440px] ${index === 1 ? "lg:mt-9" : ""}`}
            >
              <Link
                href="/projects"
                className="group relative block h-full overflow-hidden rounded-xl bg-slate-300 shadow-sm"
              >
                <Image
                  src={property.image}
                  alt={t(property.alt)}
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
                    {t(property.title)}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/85">
                    {t(property.description)}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, x: 48 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-lg lg:self-center"
        >
          <h2 className="text-5xl font-medium leading-[1.28] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
            {t({
              bn: "ক্রেতা হিসেবে যোগ দিন",
              en: "Join as a buyer",
            })}
          </h2>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
            {t({
              bn: "আপনার স্বপ্নের সম্পত্তিতে অংশ নিন। বিনিয়োগের লক্ষ্য ও বাজেট অনুযায়ী যাচাইকৃত আবাসিক প্রজেক্ট বেছে নিয়ে স্বচ্ছভাবে এগিয়ে চলুন।",
              en: "Take part in a property that fits your goals. Choose a verified residential project that suits your budget and follow every step with clarity.",
            })}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
