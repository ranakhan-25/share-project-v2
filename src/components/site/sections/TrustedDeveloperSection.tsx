"use client";

import Image from "next/image";
import { BadgeCheck, Building2, Users } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Reveal, MotionCard } from "@/components/ui/Reveal";

// Trusted developer section, modelled on the Biswas Builders screenshot.
// NOTE: no file named "building" exists in GitHub public/ or public/image/
// as of rana head b914645d (checked: agro1, car1, filed1, image1-3.webp,
// images1, images3-8.jpg, logo.jpeg only). So the building photo below is
// the site's default hero/project image "/image/images1.jpg" as a
// fallback. When the user pushes the real building photo from local
// (e.g. public/image/building.png), change BUILDING_IMAGE to that exact
// path in this one place. The ownership certificate is a styled CSS card,
// not a separate image file.
const BUILDING_IMAGE = "/image/images1.jpg";
const BUILDING_IMAGE_FALLBACK = "/image/image1.webp";

export function TrustedDeveloperSection() {
  const { t } = useLang();

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
        {/* Left: tall building photo with overlapping certificate card */}
        <Reveal variant="zoom" duration={2} className="relative min-h-[440px] w-full overflow-hidden bg-slate-100 sm:min-h-[560px] lg:min-h-[640px]">
          <Image
            src={BUILDING_IMAGE}
            alt={t({
              bn: "বিশ্বাস বিল্ডার্সের ভবন",
              en: "Biswas Builders building",
            })}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-top"
            onError={(e) => {
              e.currentTarget.src = BUILDING_IMAGE_FALLBACK;
            }}
          />
          {/* Property Ownership Certificate — styled card, as in the screenshot */}
          <Reveal variant="flip" duration={1} delay={0.4} className="absolute bottom-6 left-4 w-[190px] -rotate-2 bg-white p-4 shadow-xl ring-1 ring-emerald-700/30 sm:left-8 sm:w-[220px] sm:p-5">
            <p className="text-center text-[11px] font-extrabold uppercase tracking-[0.18em] text-emerald-800">
              {t({
                bn: "সম্পত্তির মালিকানা সনদ",
                en: "Property Ownership",
              })}
            </p>
            <p className="mt-0.5 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-700">
              {t({ bn: "সার্টিফিকেট", en: "Certificate" })}
            </p>
            <div className="mt-3 border-t border-emerald-700/20 pt-3 text-[11px] leading-relaxed text-slate-600">
              <p className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-500">
                  {t({ bn: "প্রপার্টির নাম", en: "Property Name" })}
                </span>
                <span className="font-bold text-slate-800">Biswas Rakatul</span>
              </p>
              <p className="mt-2 flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-500">
                  {t({ bn: "মালিকানা", en: "Ownership" })}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {t({ bn: "যাচাইকৃত", en: "Verified" })}
                </span>
              </p>
            </div>
            <div className="mt-3 flex justify-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-700 text-white ring-4 ring-emerald-700/20">
                <BadgeCheck className="h-5 w-5" />
              </span>
            </div>
          </Reveal>
        </Reveal>

        {/* Right: developer intro + two trust cards */}
        <div className="flex flex-col gap-6">
          <Reveal variant="up" duration={2} delay={0.2} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
              {/* Biswas Builders Limited logo — text mark (no logo file in repo) */}
              <div className="shrink-0 text-center sm:text-left">
                <p className="text-2xl font-extrabold leading-none tracking-tight text-[#1D4ED8]">
                  BBL
                </p>
                <p className="mt-1 text-sm font-bold leading-tight text-[#1D4ED8]">
                  Biswas Builders Limited
                </p>
              </div>
              <h2 className="text-xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-[1.35rem]">
                {t({
                  bn: "রিয়েল এস্টেট ও নির্মাণে ৩০+ বছরের শক্তিশালী ঐতিহ্য নিয়ে একটি বৈচিত্র্যময় ব্যবসায়িক গ্রুপ।",
                  en: "A diversified business group with a strong legacy in real estate & construction for 30+ years.",
                })}
              </h2>
            </div>
            <p className="mt-5 leading-relaxed text-slate-600">
              {t({
                bn: "বিশ্বাস বিল্ডার্স লিমিটেড বাংলাদেশের সবচেয়ে বিশ্বস্ত রিয়েল এস্টেট ও নির্মাণ গ্রুপগুলোর একটি, যাদের পোর্টফোলিওতে সারা দেশে আবাসিক, বাণিজ্যিক ও মিশ্র ব্যবহারের উন্নয়ন প্রকল্প রয়েছে। গুণমান ও সততার তাদের ঐতিহ্যই শেয়ার প্রজেক্টের ভিত্তি।",
                en: "Biswas Builders Limited is one of Bangladesh's most trusted real estate and construction groups, with a portfolio spanning residential, commercial, and mixed-use developments across the country. Their legacy of quality and integrity is the foundation Share Project is built on.",
              })}
            </p>
          </Reveal>

          <div className="grid flex-1 grid-cols-1 gap-6 sm:grid-cols-2">
            <MotionCard variant="left" delay={0.2} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Building2 className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-extrabold tracking-tight text-slate-900">
                  Biswas Builders
                </h3>
              </div>
              <p className="mt-4 leading-relaxed text-slate-600">
                {t({
                  bn: "সারা বাংলাদেশে রিয়েল এস্টেট উন্নয়নে ৩০ বছরেরও বেশি শ্রেষ্ঠত্ব।",
                  en: "Over 30 years of excellence in real estate development across Bangladesh.",
                })}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
                <div>
                  <p className="text-xl font-extrabold text-emerald-600">30+</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {t({ bn: "বছরের অভিজ্ঞতা", en: "Years of Experience" })}
                  </p>
                </div>
                <div>
                  <p className="text-xl font-extrabold text-emerald-600">300+</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {t({ bn: "সম্পন্ন প্রজেক্ট", en: "Completed Projects" })}
                  </p>
                </div>
              </div>
            </MotionCard>

            <MotionCard variant="right" delay={0.4} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Users className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-extrabold tracking-tight text-slate-900">
                  {t({ bn: "আস্থার ওপর গড়া", en: "Built on Trust" })}
                </h3>
              </div>
              <p className="mt-4 leading-relaxed text-slate-600">
                {t({
                  bn: "হাজারো সন্তুষ্ট গ্রাহক এবং মানসম্মত কাজের ধারাবাহিক ঐতিহ্য।",
                  en: "Thousands of satisfied customers and a legacy of delivering quality.",
                })}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
                <div>
                  <p className="text-xl font-extrabold text-emerald-600">1000+</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {t({ bn: "সুখী পরিবার", en: "Happy Families" })}
                  </p>
                </div>
                <div>
                  <p className="text-xl font-extrabold text-emerald-600">
                    {t({ bn: "বিশ্বস্ত", en: "Trusted" })}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {t({ bn: "শিল্পের নেতা", en: "Industry Leader" })}
                  </p>
                </div>
              </div>
            </MotionCard>
          </div>
        </div>
      </div>
    </section>
  );
}
