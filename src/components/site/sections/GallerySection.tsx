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

const TILE_CLASSES = [
  "col-span-2 row-span-2",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-2",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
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
    <section className="w-full py-10 sm:py-14">
      <div className="overflow-hidden rounded-3xl bg-slate-950 px-4 py-10 text-white shadow-xl ring-1 ring-slate-900/10 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400 ring-1 ring-emerald-400/30">
            {t({ bn: "আমাদের গ্যালারি", en: "Our Gallery" })}
          </span>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
            {t({ bn: "প্রিমিয়াম প্রপার্টির ", en: "Premium Properties, " })}
            <span className="text-emerald-400">
              {t({ bn: "ঝলক দেখুন", en: "Up Close" })}
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {t({
              bn: "আবাসিক অ্যাপার্টমেন্ট, রিসোর্ট ও বাণিজ্যিক প্রজেক্ট — আমাদের সেরা প্রপার্টিগুলোর ছবি এক নজরে দেখুন। ছবিতে ক্লিক করলে বড় করে দেখা যাবে।",
              en: "Apartments, resorts and commercial projects — take a look at our finest properties at a glance. Click any image to view it larger.",
            })}
          </p>
        </motion.div>

        <div className="grid auto-rows-[140px] grid-cols-2 gap-3 sm:auto-rows-[180px] sm:gap-4 md:grid-cols-4">
          {images.map((src, idx) => (
            <motion.button
              key={`${idx}-${src.slice(0, 32)}`}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: (idx % 4) * 0.06 }}
              onClick={() => setSelected(idx)}
              className={`group relative overflow-hidden rounded-2xl bg-slate-800 ring-1 ring-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${TILE_CLASSES[idx % TILE_CLASSES.length]}`}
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
              <span className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/0 to-slate-950/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-slate-950/70 px-2.5 py-1 text-[11px] font-bold text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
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
            className="relative h-[70vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-white/20"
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
