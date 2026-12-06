"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Play,
  Send,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Reveal, MotionButton } from "@/components/ui/Reveal";
import { getPublicSiteSettings, SITE_SETTINGS_CHANGED_EVENT, submitContactInquiry } from "@/lib/share-project-api";

type FormValues = {
  name: string;
  phone: string;
  email: string;
  address: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const EMPTY_FORM: FormValues = {
  name: "",
  phone: "",
  email: "",
  address: "",
  message: "",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INPUT_CLASS =
  "w-full rounded-none border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30";

// Fallback image under the left text when the admin has set no inquiry
// image (verified to exist in public/image/).
const INQUIRY_IMAGE_FALLBACK = "/image/images1.jpg";

export function InquiryFormSection() {
  const { t } = useLang();
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [serverMessage, setServerMessage] = useState("");

  // Admin-managed image shown under the left text (fallback: repo image).
  const [inquiryImage, setInquiryImage] = useState(INQUIRY_IMAGE_FALLBACK);

  useEffect(() => {
    let active = true;
    const load = (force = false) => {
      void getPublicSiteSettings(force)
        .then((res) => {
          if (!active) return;
          if (typeof res?.inquiryImage === "string" && res.inquiryImage.trim()) {
            setInquiryImage(res.inquiryImage);
          } else {
            setInquiryImage(INQUIRY_IMAGE_FALLBACK);
          }
        })
        .catch(() => {
          if (active) setInquiryImage(INQUIRY_IMAGE_FALLBACK);
        });
    };
    load(false);
    const onChanged = () => load(true);
    window.addEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    return () => {
      active = false;
      window.removeEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    };
  }, []);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 500);
  };

  const setValue = (key: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
    if (status !== "sending") setStatus("idle");
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!values.name.trim()) {
      next.name = t({ bn: "আপনার নাম দিন", en: "Please enter your name" });
    }
    if (!values.phone.trim()) {
      next.phone = t({ bn: "আপনার ফোন নম্বর দিন", en: "Please enter your phone number" });
    }
    if (!values.email.trim()) {
      next.email = t({ bn: "আপনার ইমেইল দিন", en: "Please enter your email" });
    } else if (!EMAIL_RE.test(values.email.trim())) {
      next.email = t({ bn: "সঠিক ইমেইল ঠিকানা দিন", en: "Please enter a valid email address" });
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    if (!validate()) return;
    setStatus("sending");
    setServerMessage("");
    try {
      await submitContactInquiry({
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        address: values.address.trim() || undefined,
        message: values.message.trim() || undefined,
      });
      setValues(EMPTY_FORM);
      setStatus("success");
    } catch (err) {
      const data = (err as { response?: { data?: { message?: unknown } } })?.response?.data;
      const raw = data?.message;
      const detail = Array.isArray(raw)
        ? String(raw[0] ?? "")
        : typeof raw === "string"
          ? raw
          : (err as Error)?.message || "";
      setServerMessage(detail);
      setStatus("error");
    }
  };

  return (
    <section className="mx-auto w-full max-w-7xl">
      <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-none border-y border-emerald-900/10 bg-[#F3F8F3] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12"
        >
          <div className="relative grid grid-cols-1 items-stretch gap-10 lg:grid-cols-2 lg:gap-14">
            {/* Left: play button + heading + paragraph + image */}
            <div className="flex flex-col">
              <Reveal variant="zoom" duration={0.7}>
              <span className="relative inline-flex">
                <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-emerald-500/40" />
                <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-emerald-500/25 [animation-delay:750ms]" />
                <button
                  type="button"
                  onClick={scrollToForm}
                  aria-label={t({ bn: "ফর্মে যান", en: "Go to the form" })}
                  className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl shadow-emerald-900/20 transition hover:scale-105 hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F8F3] sm:h-[72px] sm:w-[72px]"
                >
                  <Play className="ml-1 h-7 w-7 fill-current" />
                </button>
              </span>
              </Reveal>

              <Reveal variant="up" duration={0.7} delay={0.08}>
              <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[2.5rem] lg:leading-[1.15]">
                {t({
                  bn: "মালিকানার মাধ্যমে প্রজেক্টে বিনিয়োগ বা নিজের প্রজেক্ট জমা দিতে চান?",
                  en: "Want to invest in a project or submit your own project through Malikana?",
                })}
              </h2>
              </Reveal>
              <Reveal variant="fade" duration={0.7} delay={0.16}>
              <p className="mt-4 leading-relaxed text-slate-600">
                {t({
                  bn: "আপনি যদি যাচাই করা প্রজেক্টে শেয়ার কিনতে চান, অথবা আপনার নিজের প্রজেক্ট মালিকানায় তালিকাভুক্ত করতে চান, তাহলে ফর্মটি সঠিক তথ্য দিয়ে পূরণ করুন। আমাদের দল যাচাই করে আপনার সাথে যোগাযোগ করবে।",
                  en: "If you want to buy shares in a verified project, or list your own project on Malikana, fill in the form with the correct information. Our team will verify it and get in touch with you.",
                })}
              </p>
              </Reveal>

              {/* Image under the left text: fills the remaining column height
                  on desktop so the left column matches the form height. */}
              <Reveal variant="fade" duration={0.7} delay={0.24} className="relative mt-8 aspect-[16/10] w-full flex-1 overflow-hidden lg:mt-10 lg:aspect-auto">
                <Image
                  src={inquiryImage}
                  alt={t({ bn: "মালিকানা — অনুসন্ধান", en: "Malikana — Inquiry" })}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="rounded-none object-cover"
                  onError={(e) => {
                    if (!e.currentTarget.src.includes("images1.jpg")) {
                      e.currentTarget.src = INQUIRY_IMAGE_FALLBACK;
                    }
                  }}
                />
              </Reveal>
            </div>

            {/* Right: white form card */}
            <Reveal variant="right" duration={0.7} delay={0.08} className="w-full">
            <form
              ref={formRef}
              id="inquiry-form"
              onSubmit={onSubmit}
              noValidate
              className="w-full rounded-none bg-white p-6 shadow-xl shadow-slate-900/10 ring-1 ring-slate-200 sm:p-8"
            >
              <h3 className="text-xl font-extrabold text-slate-900">
                {t({ bn: "অনুসন্ধান ফর্ম", en: "Inquiry Form" })}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {t({
                  bn: "সবগুলো (*) চিহ্নিত ঘর পূরণ করা আবশ্যক।",
                  en: "All fields marked (*) are required.",
                })}
              </p>

              {status === "success" && (
                <p role="status" className="mt-5 flex items-start gap-2 rounded-none bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  {t({
                    bn: "ধন্যবাদ! আপনার বার্তা পাঠানো হয়েছে। আমাদের দল যাচাই করে আপনার সাথে যোগাযোগ করবে।",
                    en: "Thank you! Your message has been sent. Our team will verify it and get in touch with you.",
                  })}
                </p>
              )}
              {status === "error" && (
                <p role="alert" className="mt-5 flex items-start gap-2 rounded-none bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 ring-1 ring-red-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {serverMessage ||
                    t({
                      bn: "দুঃখিত, বার্তা পাঠানো যায়নি। আবার চেষ্টা করুন।",
                      en: "Sorry, your message could not be sent. Please try again.",
                    })}
                </p>
              )}

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="inquiry-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t({ bn: "আপনার নাম", en: "Your Name" })} <span className="text-red-500">*</span>
                  </label>
                  <input
                    ref={nameRef}
                    id="inquiry-name"
                    type="text"
                    autoComplete="name"
                    value={values.name}
                    onChange={(e) => setValue("name", e.target.value)}
                    placeholder={t({ bn: "আপনার নাম লিখুন", en: "Enter your name" })}
                    aria-invalid={Boolean(errors.name)}
                    className={`${INPUT_CLASS} ${errors.name ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`}
                  />
                  {errors.name && <p className="mt-1 text-xs font-semibold text-red-600">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="inquiry-phone" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t({ bn: "আপনার ফোন", en: "Your Phone" })} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="inquiry-phone"
                    type="tel"
                    autoComplete="tel"
                    value={values.phone}
                    onChange={(e) => setValue("phone", e.target.value)}
                    placeholder={t({ bn: "01XXXXXXXXX", en: "01XXXXXXXXX" })}
                    aria-invalid={Boolean(errors.phone)}
                    className={`${INPUT_CLASS} ${errors.phone ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`}
                  />
                  {errors.phone && <p className="mt-1 text-xs font-semibold text-red-600">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="inquiry-email" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t({ bn: "ইমেইল", en: "Email" })} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={(e) => setValue("email", e.target.value)}
                    placeholder="example@mail.com"
                    aria-invalid={Boolean(errors.email)}
                    className={`${INPUT_CLASS} ${errors.email ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`}
                  />
                  {errors.email && <p className="mt-1 text-xs font-semibold text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="inquiry-address" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t({ bn: "ঠিকানা", en: "Address" })}
                  </label>
                  <input
                    id="inquiry-address"
                    type="text"
                    autoComplete="street-address"
                    value={values.address}
                    onChange={(e) => setValue("address", e.target.value)}
                    placeholder={t({ bn: "আপনার ঠিকানা লিখুন", en: "Enter your address" })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="inquiry-message" className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {t({ bn: "বার্তা", en: "Message" })}
                  </label>
                  <textarea
                    id="inquiry-message"
                    rows={4}
                    value={values.message}
                    onChange={(e) => setValue("message", e.target.value)}
                    placeholder={t({
                      bn: "আপনার বার্তা লিখুন — কোন প্রজেক্টে বিনিয়োগ করতে চান, বা আপনার প্রজেক্ট সম্পর্কে জানান",
                      en: "Write your message — which project you want to invest in, or tell us about your project",
                    })}
                    className={`${INPUT_CLASS} resize-y`}
                  />
                </div>

                <MotionButton className="w-full">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-none bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
                >
                  {status === "sending" ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      {t({ bn: "পাঠানো হচ্ছে…", en: "Sending…" })}
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5" />
                      {t({ bn: "এখনই পাঠান", en: "Send Now" })}
                    </>
                  )}
                </button>
                </MotionButton>
              </div>
            </form>
            </Reveal>
          </div>
      </motion.div>
    </section>
  );
}

