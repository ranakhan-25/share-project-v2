"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Play, X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Reveal, MotionButton } from "@/components/ui/Reveal";
import {
  SITE_SETTINGS_CHANGED_EVENT,
  getPublicSiteSettings,
} from "@/lib/share-project-api";

/**
 * Intro video section (landing + /intro).
 *
 * Video URL is admin-managed: Admin Settings > "পরিচিতি ভিডিও (URL)"
 * saves it as the `intro_video` site setting, fetched here via
 * getPublicSiteSettings(). NEXT_PUBLIC_INTRO_VIDEO_URL is only a
 * fallback when no admin URL is set. The thumbnail is a still image
 * (public/image/images1.jpg, fallback /image/image3.webp). Until a
 * video URL is set it shows a "coming soon" message. No fake video
 * URL is hard-coded here.
 */
const ENV_VIDEO_URL = process.env.NEXT_PUBLIC_INTRO_VIDEO_URL ?? "";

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
  const [videoUrl, setVideoUrl] = useState(ENV_VIDEO_URL);

  useEffect(() => {
    let active = true;
    const load = (force = false) => {
      void getPublicSiteSettings(force)
        .then((res) => {
          if (!active) return;
          const adminUrl = typeof res?.introVideo === "string" ? res.introVideo.trim() : "";
          setVideoUrl(adminUrl || ENV_VIDEO_URL);
        })
        .catch(() => {});
    };
    load(false);
    const onChanged = () => load(true);
    window.addEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    return () => {
      active = false;
      window.removeEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    };
  }, []);

  const embed = toEmbed(videoUrl);

  return (
    <section className="w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2 lg:gap-12">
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
                  title={t({ bn: "মালিকানা পরিচিতি ভিডিও", en: "Malikana intro video" })}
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
                  alt={t({ bn: "মালিকানা পরিচিতি", en: "Malikana introduction" })}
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
          <div className="flex flex-col justify-center">
            <Reveal variant="fade" duration={1}>
            {logoOk && (
              <Image
                src="/image/logo.jpeg"
                alt={t({ bn: "মালিকানা লোগো", en: "Malikana logo" })}
                width={120}
                height={48}
                className="h-12 w-auto object-contain"
                onError={() => setLogoOk(false)}
              />
            )}
            </Reveal>
            <Reveal variant="up" duration={2} delay={0.2}>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              {t({ bn: "মালিকানা কী?", en: "What is Malikana?" })}
            </h2>
            </Reveal>
            <Reveal variant="fade" duration={1} delay={0.4}>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              {t({
                bn: "মালিকানা একটি ডিজিটাল শেয়ার মালিকানা প্ল্যাটফর্ম, যা যেকোনো প্রজেক্টে মালিকানা সবার জন্য সহজ করে। বড় প্রজেক্টের মালিকানাকে ছোট ছোট সাশ্রয়ী শেয়ারে ভাগ করা হয়, যাতে যেকোনো ব্যক্তি যাচাই করা প্রজেক্টে মাত্র ১,০০০ টাকা থেকে শেয়ার কিনতে পারেন। আপনার শেয়ার হোল্ডিং পরিচালনা করুন, আর্থিক তথ্য দেখুন, আর স্বচ্ছভাবে সম্পদ গড়ুন। যাচাই করা যেকোনো প্রজেক্ট বা প্রতিষ্ঠানে আপনি সহজেই যুক্ত হতে পারেন, আর আপনার শেয়ার ও রিটার্ন এক জায়গা থেকে স্বচ্ছভাবে অনুসরণ করতে পারেন।",
                en: "Malikana is a digital share-ownership platform that makes owning a share in any project accessible. We break down ownership of large projects into affordable shares, allowing anyone to buy shares in trusted projects, starting from 1,000 BDT. Manage your share holdings, track financial insights, and build wealth transparently. You can easily join any verified project or institution, and follow your shares and returns transparently from one place.",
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
