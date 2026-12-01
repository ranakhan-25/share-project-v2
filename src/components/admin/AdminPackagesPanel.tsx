"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit3,
  Loader2,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import {
  confirmAdminPackageSubscription,
  createAdminPackage,
  deleteAdminPackage,
  getAdminPackages,
  getAdminPackageSubscriptions,
  updateAdminPackage,
} from "@/lib/admin-share-project-api";
import { resolveBackendAssetUrl } from "@/lib/share-project-api";
import { compressImageFileToDataUrl } from "@/lib/project-defaults";

export function AdminPackagesPanel() {
  const { t, taka, num } = useLang();
  const [packages, setPackages] = useState<any[]>([]);
  const [subs, setSubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUuid, setEditingUuid] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmingUuid, setConfirmingUuid] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    durationDays: 30,
    price: 0,
    canFavorite: true,
    canCompare: true,
    canViewViewers: true,
    canViewComparers: true,
    extraFeatures: [] as Array<string | { bn: string; en: string }>,
    paymentMethod: "manual_bkash" as "manual_bkash" | "gateway" | "free_trial",
    bkashGuideImageUrl: "",
    description: "",
    isActive: true,
  });
  const [newFeatureBn, setNewFeatureBn] = useState("");
  const [newFeatureEn, setNewFeatureEn] = useState("");

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pkgs, subRows] = await Promise.all([getAdminPackages(), getAdminPackageSubscriptions()]);
      setPackages(Array.isArray(pkgs) ? pkgs : []);
      setSubs(Array.isArray(subRows) ? subRows : []);
    } catch {
      toast.error("Failed to load packages");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const openCreate = () => {
    setEditingUuid(null);
    setNewFeatureBn("");
    setNewFeatureEn("");
    setForm({
      name: "",
      durationDays: 30,
      price: 0,
      canFavorite: true,
      canCompare: true,
      canViewViewers: true,
      canViewComparers: true,
      extraFeatures: [],
      paymentMethod: "manual_bkash",
      bkashGuideImageUrl: "",
      description: "",
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (pkg: any) => {
    setEditingUuid(pkg.uuid);
    setNewFeatureBn("");
    setNewFeatureEn("");
    setForm({
      name: String(pkg.name || ""),
      durationDays: Number(pkg.durationDays || 30),
      price: Number(pkg.price || 0),
      canFavorite: Boolean(pkg.canFavorite),
      canCompare: Boolean(pkg.canCompare),
      canViewViewers: Boolean(pkg.canViewViewers),
      canViewComparers: Boolean(pkg.canViewComparers),
      extraFeatures: Array.isArray(pkg.extraFeatures) ? pkg.extraFeatures : [],
      paymentMethod: (pkg.paymentMethod || "free_trial") as any,
      bkashGuideImageUrl: resolveBackendAssetUrl(pkg.bkashGuideImageUrl || ""),
      description: String(pkg.description || ""),
      isActive: pkg.isActive !== undefined ? Boolean(pkg.isActive) : true,
    });
    setModalOpen(true);
  };

  const addCustomFeature = () => {
    const bn = newFeatureBn.trim();
    const en = newFeatureEn.trim();
    if (!bn && !en) return;
    if (!bn || !en) {
      toast.error(
        t({
          bn: "একটি ফিল্ড পূরণ করলে বাংলা ও ইংরেজি উভয় ফিল্ডই পূরণ করতে হবে!",
          en: "Both Bangla and English feature fields are required!",
        }),
      );
      return;
    }
    setForm((prev) => ({
      ...prev,
      extraFeatures: [...prev.extraFeatures, { bn, en }],
    }));
    setNewFeatureBn("");
    setNewFeatureEn("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Package name is required");
    const pendingBn = newFeatureBn.trim();
    const pendingEn = newFeatureEn.trim();
    if ((pendingBn && !pendingEn) || (!pendingBn && pendingEn)) {
      return toast.error(
        t({
          bn: "কাস্টম ফিচারের বাংলা ও ইংরেজি উভয় ফিল্ডই পূরণ করুন!",
          en: "Please fill in both Bangla and English custom feature fields!",
        }),
      );
    }
    const payload =
      pendingBn && pendingEn
        ? { ...form, extraFeatures: [...form.extraFeatures, { bn: pendingBn, en: pendingEn }] }
        : form;
    setSaving(true);
    try {
      if (editingUuid) {
        await updateAdminPackage(editingUuid, payload);
        toast.success("Package updated!");
      } else {
        await createAdminPackage(form);
        toast.success("Package created!");
      }
      setModalOpen(false);
      await loadAll();
    } catch (err: any) {
      toast.error(err?.message || "Failed to save package");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (uuid: string) => {
    try {
      await deleteAdminPackage(uuid);
      toast.success("Package deleted");
      await loadAll();
    } catch {
      toast.error("Could not delete package");
    }
  };

  const handleConfirmSub = async (uuid: string) => {
    setConfirmingUuid(uuid);
    try {
      const res: any = await confirmAdminPackageSubscription(uuid);
      toast.success(res?.data?.message || res?.message || "Subscription confirmed & activated!");
      await loadAll();
    } catch (err: any) {
      toast.error(err?.message || "Could not confirm subscription");
    } finally {
      setConfirmingUuid(null);
    }
  };

  const activeSubsCount = subs.filter((s) => s.status === "active").length;
  const pendingSubsCount = subs.filter((s) => s.status !== "active").length;
  const totalRevenue = subs
    .filter((s) => s.status === "active")
    .reduce((sum, s) => sum + Number(s.price || 0), 0);

  const methodMeta = (method: string) => {
    if (method === "manual_bkash") {
      return {
        label: t({ bn: "ম্যানুয়াল বিকাশ", en: "Manual bKash" }),
        badgeClass: "bg-pink-50 text-pink-700 ring-1 ring-pink-200/80",
        barClass: "from-pink-500 to-rose-500",
        priceBg: "bg-pink-50/50 border-pink-100",
      };
    }
    if (method === "gateway") {
      return {
        label: t({ bn: "পেমেন্ট গেটওয়ে", en: "Payment Gateway" }),
        badgeClass: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80",
        barClass: "from-indigo-500 to-sky-500",
        priceBg: "bg-indigo-50/50 border-indigo-100",
      };
    }
    return {
      label: t({ bn: "ফ্রি ট্রায়াল", en: "Free Trial" }),
      badgeClass: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
      barClass: "from-emerald-500 to-teal-500",
      priceBg: "bg-emerald-50/50 border-emerald-100",
    };
  };

  return (
    <div className="space-y-6">
      {/* Premium Packages Header */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white via-slate-50/70 to-emerald-50/40 p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-600/20">
              <Package className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                <Sparkles className="h-3 w-3" />
                {t({ bn: "সাবস্ক্রিপশন ও প্রাইসিং", en: "Subscriptions & Pricing" })}
              </span>
              <h1 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                {t({ bn: "প্যাকেজ ম্যানেজমেন্ট", en: "Packages Management" })}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                {t({
                  bn: "১০/৩০/৩৬৫ দিন মেয়াদের প্যাকেজ, ফিচার পারমিশন এবং বিকাশ/গেটওয়ে/ফ্রি ট্রায়াল পেমেন্ট মেথড সেট করুন।",
                  en: "Create dynamic packages with duration, feature permissions, and bKash/Gateway/Free Trial payment methods.",
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            {t({ bn: "নতুন প্যাকেজ", en: "Create Package" })}
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200/70 bg-white/90 px-4 py-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>{t({ bn: "মোট প্যাকেজ", en: "Total Packages" })}</span>
              <Package className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <p className="mt-1 text-lg font-extrabold text-slate-900">{num(packages.length)}</p>
          </div>
          <div className="rounded-xl border border-slate-200/70 bg-white/90 px-4 py-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>{t({ bn: "সক্রিয় সাবস্ক্রিপশন", en: "Active Plans" })}</span>
              <Users className="h-3.5 w-3.5 text-sky-600" />
            </div>
            <p className="mt-1 text-lg font-extrabold text-emerald-700">{num(activeSubsCount)}</p>
          </div>
          <div className="rounded-xl border border-slate-200/70 bg-white/90 px-4 py-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>{t({ bn: "পেন্ডিং কনফার্মেশন", en: "Pending Approval" })}</span>
              <Clock className="h-3.5 w-3.5 text-amber-600" />
            </div>
            <p className="mt-1 text-lg font-extrabold text-amber-600">{num(pendingSubsCount)}</p>
          </div>
          <div className="rounded-xl border border-slate-200/70 bg-white/90 px-4 py-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>{t({ bn: "সক্রিয় আয়", en: "Active Revenue" })}</span>
              <Wallet className="h-3.5 w-3.5 text-indigo-600" />
            </div>
            <p className="mt-1 text-lg font-extrabold text-slate-900">{taka(totalRevenue)}</p>
          </div>
        </div>
      </div>

      {/* Packages Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/70" />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-bold text-slate-700">
            {t({ bn: "এখনও কোনো প্যাকেজ তৈরি করা হয়নি", en: "No packages created yet" })}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {t({ bn: "উপরের 'নতুন প্যাকেজ' বাটনে ক্লিক করে প্রথম প্যাকেজ তৈরি করুন।", en: "Click Create Package above to add your first subscription plan." })}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => {
            const meta = methodMeta(pkg.paymentMethod);
            const coreFeatures = [
              { label: t({ bn: "ফেভারিট করে রাখা", en: "Save to Favorites" }), enabled: Boolean(pkg.canFavorite) },
              { label: t({ bn: "প্রজেক্ট কমপারিজন", en: "Project Comparison" }), enabled: Boolean(pkg.canCompare) },
              { label: t({ bn: "কে ভিউ করেছে দেখা", en: "See Who Viewed" }), enabled: Boolean(pkg.canViewViewers) },
              { label: t({ bn: "কে কমপেয়ার করেছে দেখা", en: "See Who Compared" }), enabled: Boolean(pkg.canViewComparers) },
            ];
            return (
              <div
                key={pkg.uuid}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
              >
                {/* Top gradient accent bar */}
                <div className={`h-1.5 w-full bg-gradient-to-r ${meta.barClass}`} />

                <div className="flex flex-1 flex-col p-5">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                      <Clock className="h-3 w-3 text-slate-500" />
                      {num(pkg.durationDays)} {t({ bn: "দিন", en: "Days" })}
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${meta.badgeClass}`}>
                      <CreditCard className="h-3 w-3" />
                      {meta.label}
                    </span>
                  </div>

                  {/* Title & Price Box */}
                  <div className="mt-4">
                    <h3 className="text-lg font-extrabold tracking-tight text-slate-900">{pkg.name}</h3>
                    {pkg.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{pkg.description}</p>
                    )}
                  </div>

                  <div className={`mt-4 rounded-xl border px-4 py-3 ${meta.priceBg}`}>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-black tracking-tight text-slate-950">
                        {pkg.paymentMethod === "free_trial" ? t({ bn: "ফ্রি", en: "Free" }) : taka(pkg.price)}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        / {num(pkg.durationDays)} {t({ bn: "দিন", en: "days" })}
                      </span>
                    </div>
                  </div>

                  {/* Structured Feature Checklist */}
                  <ul className="mt-4 space-y-2 text-xs">
                    {coreFeatures.map((feat) => (
                      <li
                        key={feat.label}
                        className={`flex items-center gap-2 ${feat.enabled ? "font-medium text-slate-700" : "text-slate-400 line-through"}`}
                      >
                        {feat.enabled ? (
                          <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-slate-300" />
                        )}
                        <span>{feat.label}</span>
                      </li>
                    ))}
                    {Array.isArray(pkg.extraFeatures) &&
                      pkg.extraFeatures.map((feat: string | { bn: string; en: string }, idx: number) => (
                        <li key={idx} className="flex items-center gap-2 font-medium text-slate-700">
                          <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-indigo-100 text-indigo-700">
                            <Sparkles className="h-2.5 w-2.5" />
                          </span>
                          <span>{typeof feat === "string" ? feat : t(feat)}</span>
                        </li>
                      ))}
                  </ul>

                  {/* bKash Guide Image Preview */}
                  {pkg.bkashGuideImageUrl && (
                    <div className="mt-4 overflow-hidden rounded-xl border border-pink-100 bg-pink-50/30 p-2">
                      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-pink-700">
                        {t({ bn: "বিকাশ পেমেন্ট গাইডলাইন", en: "bKash Payment Guide" })}
                      </p>
                      <img
                        src={resolveBackendAssetUrl(pkg.bkashGuideImageUrl)}
                        alt="bKash guide"
                        className="h-24 w-full rounded-lg border border-white object-cover shadow-2xs"
                      />
                    </div>
                  )}

                  {/* Footer Actions pinned to bottom */}
                  <div className="mt-auto pt-5">
                    <div className="flex items-center gap-2 border-t border-slate-100 pt-3.5">
                      <button
                        type="button"
                        onClick={() => openEdit(pkg)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        {t({ bn: "এডিট", en: "Edit" })}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(pkg.uuid)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/40 px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t({ bn: "ডিলিট", en: "Delete" })}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Package Subscriptions & Confirm Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                {t({ bn: "প্যাকেজ অর্ডার ও সাবস্ক্রিপশনসমূহ", en: "Package Subscriptions & Payment Confirmations" })}
              </h2>
              <p className="text-[11px] text-slate-500">
                {t({ bn: "বায়ারদের ট্রানজেকশন যাচাই করে প্যাকেজ অ্যাক্টিভ করুন", en: "Verify buyer transactions and activate pending packages" })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700">
              {num(subs.length)} {t({ bn: "টি অর্ডার", en: "Orders" })}
            </span>
            {pendingSubsCount > 0 && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800">
                {num(pendingSubsCount)} {t({ bn: "পেন্ডিং", en: "Pending" })}
              </span>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Buyer</th>
                <th className="px-5 py-3.5">Package</th>
                <th className="px-5 py-3.5">Method &amp; Txn ID</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                    No package subscriptions yet.
                  </td>
                </tr>
              ) : (
                subs.map((s) => {
                  const initials = String(s.buyer_name || "U")
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((w: string) => w[0]?.toUpperCase())
                    .join("");
                  const sMeta = methodMeta(s.payment_method);
                  return (
                    <tr key={s.uuid} className="transition hover:bg-slate-50/80">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-xs font-extrabold text-white">
                            {initials || "U"}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{s.buyer_name}</p>
                            <p className="text-[11px] text-slate-500">
                              {s.buyer_phone} • {s.buyer_email}
                            </p>
                            {s.buyer_address && <p className="text-[10px] text-slate-400">{s.buyer_address}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">{s.package_name}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                          {num(s.duration_days)} {t({ bn: "দিন", en: "days" })} •{" "}
                          <span className="font-bold text-slate-800">{taka(Number(s.price || 0))}</span>
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${sMeta.badgeClass}`}>
                          {sMeta.label}
                        </span>
                        {s.transaction_number && (
                          <p className="mt-1.5 inline-block rounded-md bg-pink-50 px-2 py-0.5 font-mono text-[11px] font-bold text-pink-700">
                            Txn: {s.transaction_number}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            s.status === "active"
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
                              : "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              s.status === "active" ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                          />
                          {String(s.status || "pending").toUpperCase()}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {s.status !== "active" ? (
                          <button
                            type="button"
                            disabled={confirmingUuid === s.uuid}
                            onClick={() => void handleConfirmSub(s.uuid)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {confirmingUuid === s.uuid ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            Confirm
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Active
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Package Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingUuid ? "Edit Package" : "Create New Package"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 block">Package Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Monthly Pro Plan"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block">Duration (Days) *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.durationDays}
                  onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
                />
                <div className="mt-1.5 flex gap-1.5">
                  {[10, 30, 365].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setForm({ ...form, durationDays: d })}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 hover:bg-emerald-100"
                    >
                      {d} দিন
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block">Price (BDT) *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">Features Included</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { key: "canFavorite", label: "Favorite (ফেভারিট)" },
                  { key: "canCompare", label: "Compare (কমপারিজন)" },
                  { key: "canViewViewers", label: "See Viewers (কে দেখেছে)" },
                  { key: "canViewComparers", label: "See Comparers (কে কমপেয়ার করেছে)" },
                ].map((f) => (
                  <label key={f.key} className="flex items-center gap-2 rounded-xl border border-slate-200 p-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean((form as any)[f.key])}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })}
                      className="accent-emerald-600"
                    />
                    <span>{f.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block">
                {t({ bn: "প্যাকেজ বিবরণ (ঐচ্ছিক)", en: "Package Description (Optional)" })}
              </label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g. Best for active investors & project analysts"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
              <label className="text-xs font-bold text-slate-700 block">
                {t({
                  bn: "আরো কাস্টম ফিচার যোগ করুন (বাংলা ও ইংরেজি উভয়ই দিন)",
                  en: "Add Extra Custom Features (Both Bangla & English required)",
                })}
              </label>
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={newFeatureBn}
                  onChange={(e) => setNewFeatureBn(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomFeature();
                    }
                  }}
                  placeholder={t({ bn: "বাংলায়: ২৪/৭ প্রায়োরিটি সাপোর্ট...", en: "Bangla: ২৪/৭ প্রায়োরিটি সাপোর্ট..." })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                />
                <input
                  type="text"
                  value={newFeatureEn}
                  onChange={(e) => setNewFeatureEn(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomFeature();
                    }
                  }}
                  placeholder={t({ bn: "ইংরেজিতে: 24/7 Priority Support...", en: "English: 24/7 Priority Support..." })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={addCustomFeature}
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t({ bn: "যোগ করুন", en: "Add Feature" })}
                </button>
              </div>
              {form.extraFeatures.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {form.extraFeatures.map((feat, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                    >
                      <Check className="h-3 w-3 text-emerald-600" />
                      {typeof feat === "string" ? feat : `${feat.bn} • ${feat.en}`}
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            extraFeatures: prev.extraFeatures.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block">Payment Method *</label>
              <select
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as any })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500"
              >
                <option value="free_trial">Free Trial (পেমেন্ট লাগবে না)</option>
                <option value="manual_bkash">Manual bKash (ম্যানুয়াল বিকাশ)</option>
                <option value="gateway">Payment Gateway (SSLCommerz)</option>
              </select>
            </div>

            {form.paymentMethod === "manual_bkash" && (
              <div className="rounded-xl border border-pink-200 bg-pink-50/40 p-3 space-y-2">
                <label className="text-xs font-bold text-pink-900 block">
                  bKash Payment Guideline Image (URL or Upload)
                </label>
                <input
                  type="text"
                  value={form.bkashGuideImageUrl}
                  onChange={(e) => setForm({ ...form, bkashGuideImageUrl: e.target.value })}
                  placeholder="https://... or upload image"
                  className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs outline-none"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const dataUrl = await compressImageFileToDataUrl(file);
                    setForm((prev) => ({ ...prev, bkashGuideImageUrl: dataUrl }));
                  }}
                  className="block w-full text-xs text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-pink-100 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-pink-700"
                />
                {form.bkashGuideImageUrl && (
                  <img
                    src={form.bkashGuideImageUrl}
                    alt="bKash guide preview"
                    className="h-24 w-full rounded-xl border border-pink-100 object-contain bg-white"
                  />
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                {saving ? "Saving..." : "Save Package"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
