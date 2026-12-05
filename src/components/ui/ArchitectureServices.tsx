"use client";

import { motion, type Variants } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useLang } from "@/lib/i18n";

const experiences = [
  {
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
  hidden: { opacity: 0, y: 40, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 1, ease: [0.22, 1, 0.36, 1] } },
};

export default function ArchitectureServices() {
  const { t } = useLang();

  return (
    <section className="bg-white py-4 text-ink-950 md:py-10">
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        {/* Experience Stats */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: false, amount: 0.3, margin: "-60px" }}
          className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-8"
        >
          {experiences.map((exp) => (
            <motion.div
              key={exp.title.en}
              variants={item}
              whileHover={{ y: -4 }}
              className="text-left"
            >
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-950/50">
                {t(exp.title)}
              </p>
              <h3 className="text-2xl font-light tracking-tight text-ink-950 sm:text-3xl md:text-4xl">
                {t(exp.highlight)}
              </h3>
            </motion.div>
          ))}
        </motion.div>

       
      </div>
    </section>
  );
}
