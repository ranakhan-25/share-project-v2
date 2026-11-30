"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Check, CheckCircle2, Edit3, Loader2, Package, Plus, Trash2, X } from "lucide-react";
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
    extraFeatures: [] as string[],
    paymentMethod: "manual_bkash" as "manual_bkash" | "gateway" | "free_trial",
    bkashGuideImageUrl: "",
    description: "",
    isActive: true,
  });
  const [newFeatureInput, setNewFeatureInput] = useState("");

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
    setNewFeatureInput("");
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
    setNewFeatureInput("");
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
    const val = newFeatureInput.trim();
    if (!val) return;
    setForm((prev) => ({
      ...prev,
      extraFeatures: [...prev.extraFeatures, val],
    }));
    setNewFeatureInput("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Package name is required");
    setSaving(true);
    try {
      if (editingUuid) {
        await updateAdminPackage(editingUuid, form);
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

  return (
    <div className="space-y-8">
      {/* Packages Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            {t({ bn: "প্যাকেজ ম্যানেজমেন্ট", en: "Packages Management" })}
          </h1>
          <p className="text-xs text-slate-500">
            {t({
              bn: "১০/৩০/৩৬৫ দিন মেয়াদের প্যাকেজ, ফিচার পারমিশন এবং বিকাশ/গেটওয়ে/ফ্রি ট্রায়াল পেমেন্ট মেথড সেট করুন।",
              en: "Create dynamic packages with duration, feature permissions, and bKash/Gateway/Free Trial payment methods.",
            })}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          {t({ bn: "নতুন প্যাকেজ", en: "Create Package" })}
        </button>
      </div>

      {/* Packages Grid */}
      {loading ? (
        <div className="py-8 text-center text-xs text-slate-400">Loading packages...</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <div key={pkg.uuid} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    <Package className="h-3 w-3" />
                    {num(pkg.durationDays)} {t({ bn: "দিন", en: "Days" })}
                  </span>
                  <h3 className="mt-1.5 text-base font-extrabold text-slate-900">{pkg.name}</h3>
                </div>
                <span className="text-base font-extrabold text-slate-900">
                  {pkg.paymentMethod === "free_trial" ? "Free" : taka(pkg.price)}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                  Method: {pkg.paymentMethod}
                </span>
                {pkg.canFavorite && <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700">Favorite</span>}
                {pkg.canCompare && <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700">Compare</span>}
                {pkg.canViewViewers && <span className="rounded-md bg-sky-50 px-2 py-0.5 text-sky-700">Viewers</span>}
                {pkg.canViewComparers && <span className="rounded-md bg-sky-50 px-2 py-0.5 text-sky-700">Comparers</span>}
                {Array.isArray(pkg.extraFeatures) &&
                  pkg.extraFeatures.map((feat: string, idx: number) => (
                    <span key={idx} className="rounded-md bg-purple-50 px-2 py-0.5 text-purple-700">
                      {feat}
                    </span>
                  ))}
              </div>

              {pkg.bkashGuideImageUrl && (
                <img
                  src={resolveBackendAssetUrl(pkg.bkashGuideImageUrl)}
                  alt="bKash guide"
                  className="h-20 w-full rounded-xl border border-slate-100 object-cover"
                />
              )}

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(pkg)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Edit3 className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(pkg.uuid)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Package Subscriptions & Confirm Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-extrabold text-slate-900">
            {t({ bn: "প্যাকেজ অর্ডার ও সাবস্ক্রিপশনসমূহ", en: "Package Subscriptions & Payment Confirmations" })}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3">Method &amp; Txn ID</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No package subscriptions yet.
                  </td>
                </tr>
              ) : (
                subs.map((s) => (
                  <tr key={s.uuid} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{s.buyer_name}</p>
                      <p className="text-[11px] text-slate-500">
                        {s.buyer_phone} • {s.buyer_email}
                      </p>
                      {s.buyer_address && <p className="text-[10px] text-slate-400">{s.buyer_address}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{s.package_name}</p>
                      <p className="text-[11px] text-slate-500">
                        {s.duration_days} days • {taka(Number(s.price || 0))}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-slate-700">{s.payment_method}</span>
                      {s.transaction_number && (
                        <p className="font-mono text-[11px] font-bold text-pink-700">Txn: {s.transaction_number}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          s.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {String(s.status || "pending").toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {s.status !== "active" ? (
                        <button
                          type="button"
                          disabled={confirmingUuid === s.uuid}
                          onClick={() => void handleConfirmSub(s.uuid)}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {confirmingUuid === s.uuid ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          Confirm
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-emerald-600">Active</span>
                      )}
                    </td>
                  </tr>
                ))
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

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                {t({ bn: "আরো কাস্টম ফিচার যোগ করুন", en: "Add Extra Custom Features" })}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newFeatureInput}
                  onChange={(e) => setNewFeatureInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomFeature();
                    }
                  }}
                  placeholder={t({ bn: "যেমন: ২৪/৭ প্রায়োরিটি সাপোর্ট...", en: "e.g. 24/7 Priority Support..." })}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={addCustomFeature}
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t({ bn: "যোগ", en: "Add" })}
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
                      {feat}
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
