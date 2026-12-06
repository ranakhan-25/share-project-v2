"use client";

import { useEffect, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { Building2, ClipboardList, Layers, Wrench } from "lucide-react";
import Image from "next/image";
import { useLang } from "@/lib/i18n";
import {
  DEFAULT_EXPERIENCE_STATS,
  SITE_SETTINGS_CHANGED_EVENT,
  getPublicSiteSettings,
  type ExperienceStat,
} from "@/lib/share-project-api";

const experiences = [
  {
    icon: Building2,
    iconColor: "bg-orange-500",
    title: {
      bn: "আর্কিটেকচার এক্সপেরিয়েন্স",
      en: "ARCHITECTURE EXPERIENCE",
    },
    highlight: {
      bn: "২০+ বছর",
      en: "20+ Year",
    },
    desc: {
      bn: "ইউনিক ও এসথেটিক বিবেচনায় রেখে বিভিন্ন আর্কিটেকচারাল সমাধান তৈরি করা",
      en: "Menyusun berbagai solusi arsitektur dengan mempertimbangkan keunikan dan estetika",
    },
  },
  {
    icon: ClipboardList,
    iconColor: "bg-amber-400",
    title: {
      bn: "প্রজেক্ট ম্যানেজিং এক্সপেরিয়েন্স",
      en: "PROJECT MANAGING EXPERIENCE",
    },
    highlight: {
      bn: "২৫+ বছর",
      en: "25+ Year",
    },
    desc: {
      bn: "প্রজেক্ট সঠিকভাবে চালানোর জন্য সেরা পরিকল্পনা নিশ্চিত করা",
      en: "Memastikan perencanaan terbaik untuk memastikan berjalannya proyek",
    },
  },
  {
    icon: Wrench,
    iconColor: "bg-teal-600",
    title: {
      bn: "কনস্ট্রাকশন এক্সপেরিয়েন্স",
      en: "CONSTRUCTION EXPERIENCE",
    },
    highlight: {
      bn: "১৫+ বছর",
      en: "15+ Year",
    },
    desc: {
      bn: "সেরা ফলাফল ও মানসম্পন্ন নির্মাণ সমাধান তৈরি করা",
      en: "Membangun berbagai solusi konstruksi dengan hasil yang memuaskan dan terbaik",
    },
  },
  {
    icon: Layers,
    iconColor: "bg-violet-600",
    title: {
      bn: "সমন্বিত সেবা",
      en: "INTEGRATED SERVICES",
    },
    highlight: {
      bn: "একসাথে",
      en: "All in one place",
    },
    desc: {
      bn: "আর্কিটেকচার, পরিকল্পনা ও নির্মাণ সেবা সমন্বিতভাবে পান।",
      en: "Get architecture, planning, and construction services in one place.",
    },
  },
];

const services = [
  {
    id: "01",
    title: {
      bn: "বিল্ডিং প্ল্যানিং ও ডিজাইন",
      en: "Building planning and design",
    },
  },
  {
    id: "02",
    title: {
      bn: "আর্কিটেকচারাল ডিজাইন কনসাল্টিং",
      en: "Architectural design consulting",
    },
  },
  {
    id: "03",
    title: {
      bn: "কনস্ট্রাকশন সুপারভিশন",
      en: "Construction supervision",
    },
  },
  {
    id: "04",
    title: {
      bn: "রেসিডেনশিয়াল ও কমার্শিয়াল ইন্টেরিয়র ডিজাইন",
      en: "Interior design for residential and commercial spaces",
    },
  },
  {
    id: "05",
    title: {
      bn: "রিনোভেশন ও রিমডেলিং",
      en: "Renovation and Remodelling",
    },
  },
  {
    id: "06",
    title: {
      bn: "পুরনো স্পেস রিনোভেট করে কার্যকারিতা ও সৌন্দর্য বৃদ্ধি",
      en: "Renovating old spaces for improved functionality and aesthetics",
    },
  },
];

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.2, delayChildren: 0.1 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

export default function ArchitectureServices() {
  const { t } = useLang();
  // Admin-set experience stats (from site settings); defaults until changed.
  const [stats, setStats] = useState<ExperienceStat[]>([...DEFAULT_EXPERIENCE_STATS]);

  useEffect(() => {
    let active = true;
    const load = (force = false) => {
      void getPublicSiteSettings(force).then((res) => {
        if (!active) return;
        if (Array.isArray(res?.experienceStats) && res.experienceStats.length > 0) {
          setStats(res.experienceStats.slice(0, 4));
        }
      }).catch(() => {});
    };
    load(false);
    const onChanged = () => load(true);
    window.addEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    return () => {
      active = false;
      window.removeEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    };
  }, []);

  return (
    <section className="relative isolate overflow-hidden py-14 text-ink-950 sm:py-16 md:py-20">
      <div aria-hidden="true" className="absolute inset-0">
        <Image
          src="/image/images8.jpg"
          alt=""
          fill
          sizes="100vw"
          className="scale-105 object-cover grayscale blur-[2px]"
        />
        <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px]" />
      </div>
      <div className="relative mx-auto w-full px-4 sm:px-6 lg:px-8">
        <h2 className="mb-6 text-center text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {t({ bn: "আমাদের অভিজ্ঞতা", en: "Our Experience" })}
        </h2>
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3, margin: "-60px" }}
          className="grid grid-cols-2 items-center gap-6 md:grid-cols-4 md:gap-8"
        >
          {experiences.map((exp, idx) => {
            const Icon = exp.icon;
            const stat = stats[idx] || DEFAULT_EXPERIENCE_STATS[idx];
            const highlight = stat
              ? {
                  bn: stat.valueBn || exp.highlight.bn,
                  en: stat.valueEn || exp.highlight.en,
                }
              : exp.highlight;
            const title = stat
              ? {
                  bn: stat.labelBn || exp.title.bn,
                  en: stat.labelEn || exp.title.en,
                }
              : exp.title;
            return (
              <motion.div
                key={exp.title.en}
                variants={item}
                whileHover={{ y: -2 }}
                className="text-center"
              >
                <span className={`mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full text-white shadow-md ${exp.iconColor}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">
                  {t(highlight)}
                </h3>
                <p className="mt-1 text-[11px] font-medium text-slate-600 sm:text-xs">
                  {t(title)}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
