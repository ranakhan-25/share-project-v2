"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Play, X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Reveal, MotionButton } from "@/components/ui/Reveal";

/**
 * Intro video section (landing + /intro).
 *
 * NOTE: No real intro video file/URL exists in the repo yet, so the
 * thumbnail is a still image (public/image/images1.jpg, fallback
 * /image/image3.webp). Set NEXT_PUBLIC_INTRO_VIDEO_URL to a video file
 * URL (mp4/webm/mov) or a YouTube link and the play button will embed
 * it; until then it shows a "coming soon" message. No fake video URL
 * is hard-coded here.
 */
const VIDEO_URL = process.env.NEXT_PUBLIC_INTRO_VIDEO_URL ?? "";

function toEmbed(raw: string): { kind: "video" | "iframe"; src: string } | null {
  const url = raw.trim();
  if (!url) return null;
  const yt = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/,
  );
  if (yt) {
    return {
      kind: "iframe",
      src: `https://www.youtube.com/embed/${yt[1]}?autoplay=1&rel=0`,
    };
  }
  if (/\.(mp4|webm|mov)(\?.*)?$/i.test(url)) {
    return { kind: "video", src: url };
  }
  return { kind: "iframe", src: url };
}

export function VideoIntroSection() {
  const { t } = useLang();
  const [playing, setPlaying] = useState(false);
  const [thumbSrc, setThumbSrc] = useState("/image/images1.jpg");
  const [logoOk, setLogoOk] = useState(true);
  const embed = toEmbed(VIDEO_URL);

  return (
    <section className="w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Left: video thumbnail (green background, white play button) */}
          <Reveal variant="zoom" duration={2} className="relative h-[320px] w-full overflow-hidden rounded-2xl bg-emerald-700 shadow-xl sm:h-[420px] lg:h-[460px]">
            {playing && embed ? (
              embed.kind === "video" ? (
                <video
                  src={embed.src}
                  controls
                  autoPlay
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <iframe
                  src={embed.src}
                  title={t({ bn: "শেয়ার প্রজেক্ট পরিচিতি ভিডিও", en: "Share Project intro video" })}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              )
            ) : playing ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-emerald-800 px-6 text-center text-white">
                <p className="text-xl font-bold sm:text-2xl">
                  {t({
                    bn: "পরিচিতি ভিডিওটি শীঘ্রই যুক্ত হবে",
                    en: "The intro video will be added soon.",
                  })}
                </p>
                <p className="text-sm text-emerald-100">
                  {t({
                    bn: "ভিডিওটি তৈরি হলে এখানেই দেখতে পাবেন।",
                    en: "You will be able to watch it right here once it is ready.",
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => setPlaying(false)}
                  className="mt-2 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
                >
                  <X className="h-4 w-4" />
                  {t({ bn: "বন্ধ করুন", en: "Close" })}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label={t({ bn: "পরিচিতি ভিডিও চালান", en: "Play intro video" })}
                className="group absolute inset-0 block h-full w-full text-left"
              >
                <Image
                  src={thumbSrc}
                  alt={t({ bn: "শেয়ার প্রজেক্ট পরিচিতি", en: "Share Project introduction" })}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  onError={() => {
                    if (thumbSrc !== "/image/image3.webp") {
                      setThumbSrc("/image/image3.webp");
                    }
                  }}
                />
                <span className="absolute inset-0 bg-emerald-900/25 transition group-hover:bg-emerald-900/35" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="relative flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20">
                    <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-white/50" />
                    <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-white/30 [animation-delay:750ms]" />
                    <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-2xl transition group-hover:scale-110 sm:h-20 sm:w-20">
                      <Play className="ml-1 h-7 w-7 fill-emerald-700 text-emerald-700 sm:h-8 sm:w-8" />
                    </span>
                  </span>
                </span>
                <span className="absolute bottom-4 left-4 rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-white">
                  {t({ bn: "পরিচিতি ভিডিও", en: "Intro video" })}
                </span>
              </button>
            )}
          </Reveal>

          {/* Right: small logo + content */}
          <div>
            <Reveal variant="fade" duration={1}>
            {logoOk && (
              <Image
                src="/image/logo.jpeg"
                alt={t({ bn: "শেয়ার প্রজেক্ট লোগো", en: "Share Project logo" })}
                width={120}
                height={48}
                className="h-12 w-auto object-contain"
                onError={() => setLogoOk(false)}
              />
            )}
            </Reveal>
            <Reveal variant="up" duration={2} delay={0.2}>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              {t({ bn: "শেয়ার প্রজেক্ট কী?", en: "What is Share Project?" })}
            </h2>
            </Reveal>
            <Reveal variant="fade" duration={1} delay={0.4}>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              {t({
                bn: "শেয়ার প্রজেক্ট একটি ডিজিটাল রিয়েল এস্টেট প্ল্যাটফর্ম, যা সম্পত্তির মালিকানা সবার জন্য সহজ করে। বড় রিয়েল এস্টেট ক্রয়কে ছোট ছোট সাশ্রয়ী শেয়ারে ভাগ করা হয়, যাতে যেকোনো ব্যক্তি যাচাই করা প্রজেক্টে মাত্র ১,০০০ টাকা থেকে শেয়ার কিনতে পারেন। আপনার সম্পত্তির হোল্ডিং পরিচালনা করুন, আর্থিক তথ্য দেখুন, আর স্বচ্ছভাবে সম্পদ গড়ুন।",
                en: "Share Project is a digital real estate purchase platform that makes property ownership accessible. We break down large real estate purchases into affordable shares, allowing anyone to buy shares in trusted projects, starting from 1,000 BDT. Manage your property holdings, track financial insights, and build wealth transparently.",
              })}
            </p>
            </Reveal>
            <MotionButton delay={0.6} className="mt-6 inline-block">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-base font-bold text-emerald-700 transition hover:text-emerald-800"
            >
              {t({ bn: "প্রজেক্ট দেখুন", en: "View Projects" })}
              <ArrowRight className="h-5 w-5" />
            </Link>
            </MotionButton>
          </div>
        </div>
      </div>
    </section>
  );
}

