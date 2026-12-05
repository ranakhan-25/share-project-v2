"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Check,
  CheckCircle2,
  CreditCard,
  Crown,
  Eye,
  Heart,
  Loader2,
  Package,
  Scale,
  Sparkles,
  X,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { motion } from "motion/react";
import { Reveal } from "@/components/ui/Reveal";
import { getStoredUser } from "@/lib/admin-auth/adminAuthStorage";
import {
  getPublicPackages,
  getPublicSiteSettings,
  getUserActivePackage,
  purchasePublicPackage,
  SITE_SETTINGS_CHANGED_EVENT,
  type PricingDisplayMode,
  type SharePackageRecord,
} from "@/lib/share-project-api";

export function PackagesSection({
  compact = false,
  placement = "other",
}: {
  compact?: boolean;
  placement?: "landing" | "pricing" | "other";
}) {
  const { t, taka, num } = useLang();
  const [packages, setPackages] = useState<SharePackageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSub, setActiveSub] = useState<any>(null);
  const [displayMode, setDisplayMode] = useState<PricingDisplayMode>("both");

  const [selectedPkg, setSelectedPkg] = useState<SharePackageRecord | null>(null);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerAddress, setBuyerAddress] = useState("");
  const [transactionNumber, setTransactionNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState("");

  useEffect(() => {
    let active = true;
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const pkgStatus = sp.get("package");
      if (pkgStatus === "success") {
        toast.success(
          t({
            bn: "পেমেন্ট সফল হয়েছে! আপনার প্যাকেজ চালু হয়েছে এবং বায়ার একাউন্টের তথ্য ইমেইলে পাঠানো হয়েছে।",
            en: "Payment successful! Your package is active and account details have been emailed.",
          }),
        );
      } else if (pkgStatus === "failed") {
        toast.error(t({ bn: "পেমেন্ট সম্পন্ন হয়নি। আবার চেষ্টা করুন।", en: "Payment failed. Please try again." }));
      } else if (pkgStatus === "cancelled") {
        toast.error(t({ bn: "পেমেন্ট বাতিল করা হয়েছে।", en: "Payment was cancelled." }));
      }
    }
    void getPublicPackages()
      .then((rows) => {
        if (active) setPackages(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const user = getStoredUser() as any;
    if (user) {
      setBuyerName(String(user.name || ""));
      setBuyerPhone(String(user.phone || ""));
      setBuyerEmail(String(user.email || ""));
      void getUserActivePackage().then((sub) => {
        if (active && sub) setActiveSub(sub);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const handleOpenPurchase = (pkg: SharePackageRecord) => {
    const user = getStoredUser() as any;
    if (user) {
      setBuyerName((v) => v || String(user.name || ""));
      setBuyerPhone((v) => v || String(user.phone || ""));
      setBuyerEmail((v) => v || String(user.email || ""));
    }
    setTransactionNumber("");
    setResultMsg("");
    setSelectedPkg(pkg);
  };

  const handleSubmitPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkg) return;
    if (!buyerName.trim() || !buyerPhone.trim() || !buyerEmail.trim()) {
      toast.error(t({ bn: "নাম, ফোন এবং ইমেইল অবশ্যই দিতে হবে।", en: "Name, Phone, and Email are required." }));
      return;
    }
    if (selectedPkg.paymentMethod === "manual_bkash" && !transactionNumber.trim()) {
      toast.error(t({ bn: "বিকাশ ট্রানজেকশন নম্বর দিন।", en: "Please enter bKash Transaction Number." }));
      return;
    }

    const user = getStoredUser() as any;
    setSubmitting(true);
    try {
      const res = await purchasePublicPackage(selectedPkg.uuid, {
        buyerName: buyerName.trim(),
        buyerPhone: buyerPhone.trim(),
        buyerEmail: buyerEmail.trim(),
        buyerAddress: buyerAddress.trim() || undefined,
        transactionNumber: transactionNumber.trim() || undefined,
        userId: user?.id ? Number(user.id) : undefined,
      });

      if (res.status === "redirect" && res.paymentUrl) {
        window.location.href = res.paymentUrl;
        return;
      }

      const msg =
        res.message ||
        (res.status === "active"
          ? t({ bn: "প্যাকেজ সফলভাবে চালু হয়েছে!", en: "Package activated successfully!" })
          : t({ bn: "আপনার আবেদন জমা হয়েছে। এডমিন কনফার্ম করলে চালু হবে।", en: "Submitted! Admin will confirm shortly." }));
      setResultMsg(msg);
      toast.success(msg);
      if (user && res.status === "active") {
        void getUserActivePackage().then((sub) => {
          if (sub) setActiveSub(sub);
        });
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || "Could not complete package purchase");
    } finally {
      setSubmitting(false);
    }
  };

  const gridColsClass =
    packages.length === 1
      ? "max-w-md mx-auto grid-cols-1"
      : packages.length === 2
        ? "max-w-4xl mx-auto grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  useEffect(() => {
    if (compact || placement === "other") return;
    let active = true;
    const loadDisplay = (force = false) => {
      void getPublicSiteSettings(force).then((res) => {
        if (active && res?.pricingDisplayMode) {
          setDisplayMode(res.pricingDisplayMode);
        }
      });
    };
    loadDisplay(false);
    const onChanged = () => loadDisplay(true);
    window.addEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    return () => {
      active = false;
      window.removeEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    };
  }, [compact, placement]);

  if (!loading && packages.length === 0) return null;

  if (!compact) {
    if (placement === "landing" && displayMode !== "both" && displayMode !== "landing") {
      return null;
    }
    if (placement === "pricing" && displayMode !== "both" && displayMode !== "pricing") {
      return null;
    }
  }

  return (
    <section
      id="packages"
      className={
        compact
          ? "py-6"
          : "relative overflow-hidden py-10 sm:py-16 bg-gradient-to-b from-slate-50 via-white to-emerald-50/30 border-y border-slate-100"
      }
    >
      {!compact && (
        <>
          <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl" />
        </>
      )}

      <div className={compact ? "" : "relative mx-auto w-full px-4 sm:px-6 lg:px-8"}>
        <div className={`${compact ? "mb-6 flex flex-wrap items-end justify-between gap-4" : "mb-12 text-center"}`}>
          <Reveal variant="up" duration={2}>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 md:whitespace-nowrap">
            {t({ bn: "আপনার পছন্দের", en: "Choose Your" })}{" "}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              {t({ bn: "প্রিমিয়াম প্যাকেজ", en: "Perfect Plan" })}
            </span>
          </h2>
          </Reveal>
          <Reveal variant="fade" duration={1} delay={0.2}>
          <p className="mt-2 text-sm text-slate-500">
            {t({
              bn: "প্যাকেজ নিলে ফেভারিট, তুলনা, এবং কে কে প্রজেক্ট ভিউ ও কমপেয়ার করেছে তা অটোমেটিক দেখতে পারবেন।",
              en: "Unlock favorites, side-by-side comparisons, and instant viewer/comparer analytics automatically.",
            })}
          </p>
          </Reveal>

          {activeSub && (
            <div className={`${compact ? "" : "mt-4"} inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm`}>
              <CheckCircle2 className="h-4 w-4 text-white" />
              <span>
                {t({ bn: "সক্রিয় প্যাকেজ:", en: "Active Plan:" })} {activeSub.packageName} ({num(activeSub.durationDays)}d)
              </span>
            </div>
          )}
        </div>

        <div className={`grid gap-6 lg:gap-8 ${gridColsClass}`}>
          {packages.map((pkg, idx) => {
            const isFree = pkg.paymentMethod === "free_trial" || pkg.price <= 0;
            const isFeatured = packages.length >= 2 && idx === Math.min(1, packages.length - 1);
            const isCurrentActive = activeSub && Number(activeSub.packageId) === Number(pkg.id);

            const themes = [
              {
                card: "border border-sky-200 bg-gradient-to-b from-sky-50/80 via-white to-cyan-50/30 shadow-sm hover:border-sky-400 hover:shadow-xl hover:shadow-sky-500/10",
                topBar: "from-sky-500 to-cyan-400",
                durationBadge: "bg-sky-100 text-sky-800",
                priceBox: "bg-gradient-to-r from-sky-50 to-cyan-50/80 border-sky-200/70",
                priceText: "text-sky-950",
                iconBg: "bg-sky-100 text-sky-700",
                cta: "bg-gradient-to-r from-sky-600 to-cyan-500 text-white shadow-sky-500/25 hover:from-sky-700 hover:to-cyan-600",
              },
              {
                card: "border-2 border-emerald-500 bg-gradient-to-b from-emerald-50/90 via-white to-teal-50/40 shadow-xl shadow-emerald-500/15 ring-4 ring-emerald-500/10",
                topBar: "from-emerald-500 to-teal-400",
                durationBadge: "bg-emerald-100 text-emerald-800",
                priceBox: "bg-gradient-to-r from-emerald-50 to-teal-50/90 border-emerald-200/80",
                priceText: "text-emerald-950",
                iconBg: "bg-emerald-100 text-emerald-700",
                cta: "bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-emerald-600/25 hover:from-emerald-700 hover:to-teal-600",
              },
              {
                card: "border border-indigo-200 bg-gradient-to-b from-indigo-50/80 via-white to-violet-50/40 shadow-sm hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-500/10",
                topBar: "from-indigo-500 to-violet-500",
                durationBadge: "bg-indigo-100 text-indigo-800",
                priceBox: "bg-gradient-to-r from-indigo-50 to-violet-50/80 border-indigo-200/70",
                priceText: "text-indigo-950",
                iconBg: "bg-indigo-100 text-indigo-700",
                cta: "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-indigo-500/25 hover:from-indigo-700 hover:to-violet-700",
              },
            ];
            const theme = isFeatured ? themes[1] : themes[idx % 3];

            return (
              <motion.div
                key={pkg.uuid}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -40 : 40, y: 40, scale: 0.97 }}
                whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.25 }}
                whileHover={{ y: -6, scale: 1.01 }}
                transition={{ duration: 1, delay: idx * 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-lg p-7 transition duration-300 hover:-translate-y-1 ${theme.card}`}
              >
                <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${theme.topBar}`} />

                {isFeatured && (
                  <span className="absolute right-6 top-4 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 px-3 py-1 text-[10px] font-bold text-white shadow-sm">
                    <Crown className="h-3 w-3" />
                    {t({ bn: "জনপ্রিয়", en: "Popular" })}
                  </span>
                )}

                <div className={isFeatured ? "pt-4" : "pt-1"}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${theme.durationBadge}`}>
                      {num(pkg.durationDays)} {t({ bn: "দিন", en: "Days" })}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow-2xs ${
                        pkg.paymentMethod === "manual_bkash"
                          ? "bg-pink-600"
                          : pkg.paymentMethod === "gateway"
                            ? "bg-sky-600"
                            : "bg-emerald-600"
                      }`}
                    >
                      {pkg.paymentMethod === "manual_bkash"
                        ? t({ bn: "ম্যানুয়াল বিকাশ", en: "Manual bKash" })
                        : pkg.paymentMethod === "gateway"
                          ? t({ bn: "পেমেন্ট গেটওয়ে", en: "Payment Gateway" })
                          : t({ bn: "ফ্রি ট্রায়াল", en: "Free Trial" })}
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-extrabold text-slate-900">{pkg.name}</h3>
                  {pkg.description && <p className="mt-1 text-xs leading-relaxed text-slate-500">{pkg.description}</p>}

                  <div className={`mt-5 rounded-lg p-4 border ${theme.priceBox}`}>
                    <p className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${theme.priceText}`}>
                      {isFree ? t({ bn: "ফ্রি", en: "Free" }) : taka(pkg.price)}
                      <span className="text-xs font-semibold text-slate-500">
                        {" "}
                        / {num(pkg.durationDays)} {t({ bn: "দিন", en: "days" })}
                      </span>
                    </p>
                  </div>

                  <ul className="mt-6 space-y-3 text-xs text-slate-700">
                    <li className="flex items-center gap-2.5">
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${pkg.canFavorite ? theme.iconBg : "bg-slate-100 text-slate-400"}`}>
                        <Heart className="h-3 w-3" />
                      </span>
                      <span className={pkg.canFavorite ? "font-semibold" : "text-slate-400 line-through"}>
                        {t({ bn: "প্রজেক্ট ফেভারিট করে রাখা", en: "Save Projects to Favorites" })}
                      </span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${pkg.canCompare ? theme.iconBg : "bg-slate-100 text-slate-400"}`}>
                        <Scale className="h-3 w-3" />
                      </span>
                      <span className={pkg.canCompare ? "font-semibold" : "text-slate-400 line-through"}>
                        {t({ bn: "প্রজেক্ট কমপারিজন করা", en: "Side-by-Side Project Comparison" })}
                      </span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${pkg.canViewViewers ? theme.iconBg : "bg-slate-100 text-slate-400"}`}>
                        <Eye className="h-3 w-3" />
                      </span>
                      <span className={pkg.canViewViewers ? "font-semibold" : "text-slate-400 line-through"}>
                        {t({ bn: "কে কে ভিউ করেছে সরাসরি দেখা", en: "See Who Viewed Projects" })}
                      </span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${pkg.canViewComparers ? theme.iconBg : "bg-slate-100 text-slate-400"}`}>
                        <Sparkles className="h-3 w-3" />
                      </span>
                      <span className={pkg.canViewComparers ? "font-semibold" : "text-slate-400 line-through"}>
                        {t({ bn: "কে কে কমপেয়ার করেছে দেখা", en: "See Who Compared Projects" })}
                      </span>
                    </li>
                    {Array.isArray(pkg.extraFeatures) &&
                      pkg.extraFeatures.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-center gap-2.5">
                          <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${theme.iconBg}`}>
                            <Check className="h-3 w-3" />
                          </span>
                          <span className="font-semibold text-slate-800">
                            {typeof feat === "string" ? feat : t(feat)}
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenPurchase(pkg)}
                  className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-xs font-bold transition shadow-md ${
                    isCurrentActive
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : theme.cta
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  {isCurrentActive
                    ? t({ bn: "বর্তমান সক্রিয় প্যাকেজ (রিনিউ করুন)", en: "Active Plan (Renew)" })
                    : isFree
                      ? t({ bn: "ফ্রি ট্রায়াল শুরু করুন", en: "Start Free Trial" })
                      : t({ bn: "প্যাকেজ কিনুন", en: "Purchase Package" })}
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Purchase Modal */}
      {selectedPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">{selectedPkg.name}</h3>
                <p className="text-xs text-slate-500">
                  {num(selectedPkg.durationDays)} {t({ bn: "দিন", en: "Days" })} •{" "}
                  {selectedPkg.paymentMethod === "free_trial" ? "Free Trial" : taka(selectedPkg.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPkg(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {resultMsg ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <p className="text-sm font-bold text-slate-900">{resultMsg}</p>
                <button
                  type="button"
                  onClick={() => setSelectedPkg(null)}
                  className="mt-2 rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white"
                >
                  {t({ bn: "বন্ধ করুন", en: "Close" })}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitPurchase} className="mt-4 space-y-3.5">
                {selectedPkg.paymentMethod === "manual_bkash" && (
                  <div className="rounded-2xl border border-pink-200 bg-pink-50/50 p-3.5 space-y-2.5">
                    <p className="text-xs font-bold text-pink-800">
                      {t({ bn: "বিকাশ পেমেন্ট গাইডলাইন", en: "bKash Payment Guideline" })}
                    </p>
                    {selectedPkg.bkashGuideImageUrl && (
                      <img
                        src={selectedPkg.bkashGuideImageUrl}
                        alt="bKash payment guideline"
                        className="w-full max-h-56 rounded-xl border border-pink-100 object-contain bg-white"
                      />
                    )}
                    <div>
                      <label className="text-xs font-bold text-slate-700 block">
                        {t({ bn: "বিকাশ ট্রানজেকশন নম্বর *", en: "bKash Transaction Number *" })}
                      </label>
                      <input
                        type="text"
                        required
                        value={transactionNumber}
                        onChange={(e) => setTransactionNumber(e.target.value)}
                        placeholder="e.g. BL93X8K21P"
                        className="mt-1 w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "নাম *", en: "Full Name *" })}
                    </label>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block">
                      {t({ bn: "ফোন নম্বর *", en: "Phone Number *" })}
                    </label>
                    <input
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block">
                    {t({ bn: "ইমেইল *", en: "Email *" })}
                  </label>
                  <input
                    type="email"
                    required
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block">
                    {t({ bn: "ঠিকানা (ঐচ্ছিক)", en: "Address (Optional)" })}
                  </label>
                  <input
                    type="text"
                    value={buyerAddress}
                    onChange={(e) => setBuyerAddress(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  {selectedPkg.paymentMethod === "gateway"
                    ? t({ bn: "পেমেন্ট গেটওয়েতে যান", en: "Proceed to Payment Gateway" })
                    : t({ bn: "কনফার্ম করুন", en: "Confirm Purchase" })}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
