"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Check, CheckCircle2, CreditCard, Eye, Heart, Loader2, Package, Scale, Sparkles, X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { getStoredUser } from "@/lib/admin-auth/adminAuthStorage";
import {
  getPublicPackages,
  getUserActivePackage,
  purchasePublicPackage,
  type SharePackageRecord,
} from "@/lib/share-project-api";

export function PackagesSection({ compact = false }: { compact?: boolean }) {
  const { t, taka, num } = useLang();
  const [packages, setPackages] = useState<SharePackageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSub, setActiveSub] = useState<any>(null);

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

  if (!loading && packages.length === 0) return null;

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

  return (
    <section id="packages" className={compact ? "py-6" : "py-14 sm:py-16 bg-white border-y border-slate-100"}>
      <div className={compact ? "" : "mx-auto max-w-7xl px-5 sm:px-8"}>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-100">
              <Package className="h-3.5 w-3.5" />
              {t({ bn: "সাবস্ক্রিপশন প্যাকেজ", en: "Subscription Packages" })}
            </span>
            <h2 className="mt-2.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {t({ bn: "প্রিমিয়াম প্যাকেজসমূহ", en: "Choose Your Plan" })}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {t({
                bn: "প্যাকেজ নিলে ফেভারিট, তুলনা, এবং কে কে প্রজেক্ট ভিউ ও কমপেয়ার করেছে তা অটোমেটিক দেখতে পারবেন।",
                en: "Unlock favorites, comparisons, and instant viewer/comparer analytics automatically.",
              })}
            </p>
          </div>
          {activeSub && (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>
                {t({ bn: "সক্রিয় প্যাকেজ:", en: "Active:" })} {activeSub.packageName} ({activeSub.durationDays}d)
              </span>
            </div>
          )}
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => {
            const isFree = pkg.paymentMethod === "free_trial" || pkg.price <= 0;
            return (
              <div
                key={pkg.uuid}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700">
                      {num(pkg.durationDays)} {t({ bn: "দিন", en: "Days" })}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      {pkg.paymentMethod === "manual_bkash"
                        ? "Manual bKash"
                        : pkg.paymentMethod === "gateway"
                          ? "Payment Gateway"
                          : "Free Trial"}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-extrabold text-slate-900">{pkg.name}</h3>
                  {pkg.description && <p className="mt-1 text-xs text-slate-500">{pkg.description}</p>}

                  <p className="mt-4 text-3xl font-extrabold text-slate-900">
                    {isFree ? t({ bn: "ফ্রি", en: "Free" }) : taka(pkg.price)}
                    <span className="text-xs font-medium text-slate-400">
                      {" "}
                      / {num(pkg.durationDays)} {t({ bn: "দিন", en: "days" })}
                    </span>
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-700">
                    <li className="flex items-center gap-2">
                      <Heart className={`h-3.5 w-3.5 ${pkg.canFavorite ? "text-emerald-600" : "text-slate-300"}`} />
                      <span className={pkg.canFavorite ? "font-medium" : "text-slate-400 line-through"}>
                        {t({ bn: "প্রজেক্ট ফেভারিট করে রাখা", en: "Save to Favorites" })}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Scale className={`h-3.5 w-3.5 ${pkg.canCompare ? "text-emerald-600" : "text-slate-300"}`} />
                      <span className={pkg.canCompare ? "font-medium" : "text-slate-400 line-through"}>
                        {t({ bn: "প্রজেক্ট কমপারিজন করা", en: "Compare Projects" })}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Eye className={`h-3.5 w-3.5 ${pkg.canViewViewers ? "text-emerald-600" : "text-slate-300"}`} />
                      <span className={pkg.canViewViewers ? "font-medium" : "text-slate-400 line-through"}>
                        {t({ bn: "কে কে ভিউ করেছে সরাসরি দেখা", en: "View Who Viewed Projects" })}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Sparkles className={`h-3.5 w-3.5 ${pkg.canViewComparers ? "text-emerald-600" : "text-slate-300"}`} />
                      <span className={pkg.canViewComparers ? "font-medium" : "text-slate-400 line-through"}>
                        {t({ bn: "কে কে কমপেয়ার করেছে দেখা", en: "View Who Compared Projects" })}
                      </span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenPurchase(pkg)}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-600"
                >
                  <CreditCard className="h-4 w-4" />
                  {isFree
                    ? t({ bn: "ফ্রি ট্রায়াল নিন", en: "Start Free Trial" })
                    : t({ bn: "প্যাকেজ কিনুন", en: "Purchase Package" })}
                </button>
              </div>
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
