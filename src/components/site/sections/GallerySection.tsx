"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import {
  DEFAULT_GALLERY_IMAGES,
  SITE_SETTINGS_CHANGED_EVENT,
  getPublicSiteSettings,
} from "@/lib/share-project-api";

// Unique sharp cards: the image itself is NEVER rounded — straight
// square corners only. Uniqueness comes from the staggered heights,
// slight rotations, thick white frame and solid offset shadow.
// No black background — the section is warm ivory with soft emerald light.
const CARD_CLASSES = [
  "col-span-2 row-span-2 md:-rotate-1",
  "col-span-1 row-span-1 md:rotate-1 md:mt-10",
  "col-span-1 row-span-1 md:-rotate-1",
  "col-span-1 row-span-2 md:rotate-1 md:mt-14",
  "col-span-1 row-span-1 md:-rotate-1",
  "col-span-1 row-span-1 md:mt-8",
  "col-span-1 row-span-1 md:rotate-[1.5deg] md:mt-6",
  "col-span-1 row-span-1 md:-rotate-1",
];

export function GallerySection() {
  const { t } = useLang();
  const [images, setImages] = useState<string[]>([...DEFAULT_GALLERY_IMAGES]);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = (force = false) => {
      void getPublicSiteSettings(force).then((res) => {
        if (!active) return;
        if (Array.isArray(res?.galleryImages) && res.galleryImages.length > 0) {
          setImages(res.galleryImages.slice(0, 12));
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

  useEffect(() => {
    if (selected === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
      if (e.key === "ArrowRight") setSelected((v) => (v === null ? v : (v + 1) % images.length));
      if (e.key === "ArrowLeft")
        setSelected((v) => (v === null ? v : (v - 1 + images.length) % images.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, images.length]);

  return (
    <section className="relative w-full overflow-hidden bg-[#FBF8F1] py-12 sm:py-16">
      {/* Soft light washes — no black anywhere in the section */}
      <span aria-hidden className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
      <span aria-hidden className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-amber-200/50 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-600/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700 ring-1 ring-emerald-600/25">
              {t({ bn: "আমাদের গ্যালারি", en: "Our Gallery" })}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
              {t({ bn: "প্রিমিয়াম প্রপার্টির ", en: "Premium Properties, " })}
              <span className="text-emerald-600">
                {t({ bn: "ঝলক দেখুন", en: "Up Close" })}
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
            {t({
              bn: "আবাসিক অ্যাপার্টমেন্ট, রিসোর্ট ও বাণিজ্যিক প্রজেক্ট — আমাদের সেরা প্রপার্টিগুলোর ছবি এক নজরে দেখুন। ছবিতে ক্লিক করলে বড় করে দেখা যাবে।",
              en: "Apartments, resorts and commercial projects — take a look at our finest properties at a glance. Click any image to view it larger.",
            })}
          </p>
        </motion.div>

        <div className="grid auto-rows-[150px] grid-cols-2 gap-4 sm:auto-rows-[190px] sm:gap-5 md:grid-cols-4">
          {images.map((src, idx) => (
            <motion.button
              key={`${idx}-${src.slice(0, 32)}`}
              type="button"
              initial={{ opacity: 0, x: idx % 2 === 0 ? -32 : 32, y: 40, scale: 0.94 }}
              whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              whileHover={{ scale: 1.03, y: -6 }}
              transition={{ duration: 1, delay: (idx % 4) * 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setSelected(idx)}
              className={`group relative overflow-hidden rounded-none bg-white shadow-[10px_10px_0_rgba(16,185,129,0.18)] ring-4 ring-white transition-all duration-300 hover:-translate-y-1.5 hover:rotate-0 hover:shadow-[14px_14px_0_rgba(16,185,129,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${CARD_CLASSES[idx % CARD_CLASSES.length]}`}
              aria-label={t({ bn: `গ্যালারি ছবি ${idx + 1}`, en: `Gallery image ${idx + 1}` })}
            >
              <Image
                src={src}
                alt={t({ bn: `গ্যালারি ছবি ${idx + 1}`, en: `Gallery image ${idx + 1}` })}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
                onError={(e) => {
                  e.currentTarget.src = "/image/images1.jpg";
                }}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="absolute left-3 top-3 bg-emerald-600 px-2.5 py-1 text-[11px] font-extrabold tracking-widest text-white shadow-sm">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-900 opacity-0 shadow-sm transition-opacity duration-300 group-hover:opacity-100">
                <Expand className="h-3 w-3" />
                {t({ bn: `গ্যালারি ${idx + 1}`, en: `Gallery ${idx + 1}` })}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {selected !== null && images[selected] && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelected((selected - 1 + images.length) % images.length);
            }}
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:left-6"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div
            className="relative h-[70vh] w-full max-w-4xl overflow-hidden bg-slate-900 ring-1 ring-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[selected]}
              alt={t({ bn: `গ্যালারি ছবি ${selected + 1}`, en: `Gallery image ${selected + 1}` })}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelected((selected + 1) % images.length);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:right-6"
            aria-label="Next image"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <span className="absolute bottom-4 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
            {selected + 1} / {images.length}
          </span>
        </div>
      )}
    </section>
  );
}
