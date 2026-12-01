"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FileText,
  ImageIcon,
  Loader2,
  Map,
  MapPin,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { BANGLADESH_DIVISIONS_DATA, getUpazilasForLocation } from "@/lib/locations-data";
import {
  createAdminMouzaMap,
  deleteAdminMouzaMap,
  getAdminMouzaMaps,
} from "@/lib/admin-share-project-api";
import { resolveBackendAssetUrl } from "@/lib/share-project-api";

const DIVISIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
];

export function AdminMouzaMapsPanel() {
  const { t, num } = useLang();
  const [maps, setMaps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    division: "Dhaka",
    district: "",
    upazila: "",
    mouzaName: "",
    jlNo: "",
    khatianNo: "",
    fileType: "image" as "image" | "pdf",
    fileUrl: "",
    notes: "",
  });

  const loadMaps = async (q?: string) => {
    setLoading(true);
    try {
      const rows = await getAdminMouzaMaps(q);
      setMaps(Array.isArray(rows) ? rows : []);
    } catch {
      toast.error("Failed to load mouza maps");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMaps();
  }, []);

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be under 10MB");
      return;
    }
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setForm((prev) => ({
        ...prev,
        fileType: isPdf ? "pdf" : "image",
        fileUrl: dataUrl,
      }));
      toast.success(isPdf ? "PDF attached!" : "Image attached!");
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.division || !form.district.trim() || !form.mouzaName.trim() || !form.fileUrl.trim()) {
      toast.error("Division, District, Mouza Name, and File (Image or PDF) are required");
      return;
    }
    setSaving(true);
    try {
      await createAdminMouzaMap(form);
      toast.success(t({ bn: "মৌজা ম্যাপ সফলভাবে যোগ করা হয়েছে!", en: "Mouza map added!" }));
      setModalOpen(false);
      setForm({
        title: "",
        division: "Dhaka",
        district: "",
        upazila: "",
        mouzaName: "",
        jlNo: "",
        khatianNo: "",
        fileType: "image",
        fileUrl: "",
        notes: "",
      });
      await loadMaps(search);
    } catch (err: any) {
      toast.error(err?.message || "Failed to create mouza map");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (uuid: string) => {
    try {
      await deleteAdminMouzaMap(uuid);
      toast.success(t({ bn: "মৌজা ম্যাপ ডিলিট হয়েছে", en: "Mouza map deleted" }));
      await loadMaps(search);
    } catch {
      toast.error("Failed to delete mouza map");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-white via-indigo-50/40 to-emerald-50/40 p-6 shadow-xs">
        <div className="flex items-start gap-3.5">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-600 text-white shadow-sm">
            <Map className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              {t({ bn: "মৌজা ম্যাপ ও খতিয়ান ম্যানেজমেন্ট", en: "Mouza Maps & Khatian Management" })}
            </h1>
            <p className="text-xs text-slate-500">
              {t({
                bn: "বাংলাদেশের যেকোনো এলাকা ও খতিয়ানের মৌজা ম্যাপ (ইমেজ বা PDF) আপলোড করুন। ফিচার পেইজে ফিল্টার করে দেখা যাবে।",
                en: "Upload Mouza maps (Image or PDF) by Division, District, Upazila, and Khatian No.",
              })}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:from-indigo-700 hover:to-sky-700"
        >
          <Plus className="h-4 w-4" />
          {t({ bn: "নতুন মৌজা ম্যাপ", en: "Add Mouza Map" })}
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              void loadMaps(e.target.value);
            }}
            placeholder={t({ bn: "জেলা, মৌজা বা খতিয়ান নং দিয়ে খুঁজুন...", en: "Search district, mouza, or khatian..." })}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs outline-none focus:border-indigo-500"
          />
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
          {num(maps.length)} {t({ bn: "টি মৌজা ম্যাপ", en: "Mouza Maps" })}
        </span>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      ) : maps.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          {t({ bn: "এখনও কোনো মৌজা ম্যাপ আপলোড করা হয়নি।", en: "No Mouza maps uploaded yet." })}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {maps.map((m) => {
            const url = resolveBackendAssetUrl(m.fileUrl);
            return (
              <div key={m.uuid} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
                <div className="relative h-36 bg-slate-100">
                  {m.fileType === "pdf" ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-rose-50 text-rose-700">
                      <FileText className="h-10 w-10" />
                      <span className="mt-1 text-[10px] font-bold">PDF FILE</span>
                    </div>
                  ) : (
                    <img src={url} alt={m.mouzaName} className="h-full w-full object-cover" />
                  )}
                  <span
                    className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white ${
                      m.fileType === "pdf" ? "bg-rose-600" : "bg-indigo-600"
                    }`}
                  >
                    {m.fileType === "pdf" ? <FileText className="h-3 w-3" /> : <ImageIcon className="h-3 w-3" />}
                    {String(m.fileType || "image").toUpperCase()}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {[m.upazila, m.district, m.division].filter(Boolean).join(", ")}
                  </p>
                  <h3 className="text-sm font-extrabold text-slate-900">{m.title || m.mouzaName}</h3>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">Mouza: {m.mouzaName}</span>
                    {m.jlNo && <span className="rounded bg-indigo-50 px-2 py-0.5 text-indigo-700">JL: {m.jlNo}</span>}
                    {m.khatianNo && (
                      <span className="rounded bg-amber-50 px-2 py-0.5 text-amber-800">Khatian: {m.khatianNo}</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-indigo-600 hover:underline"
                    >
                      {t({ bn: "ফাইল দেখুন", en: "Open File" })}
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleDelete(m.uuid)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900">
                {t({ bn: "নতুন মৌজা ম্যাপ যোগ করুন", en: "Add Bangladesh Mouza Map" })}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-slate-700">Division *</label>
                <select
                  value={form.division}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, division: e.target.value, district: "" }))
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold"
                >
                  {BANGLADESH_DIVISIONS_DATA.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name} ({d.bnName})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">District *</label>
                <select
                  required
                  value={form.district}
                  onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold"
                >
                  <option value="">Select District...</option>
                  {(
                    BANGLADESH_DIVISIONS_DATA.find((d) => d.name === form.division)?.districts ||
                    []
                  ).map((dist) => (
                    <option key={dist.id} value={dist.name}>
                      {dist.name} ({dist.bnName})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Upazila / Thana</label>
                <select
                  value={form.upazila}
                  onChange={(e) => setForm((f) => ({ ...f, upazila: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold"
                >
                  <option value="">Select Upazila / Thana...</option>
                  {getUpazilasForLocation(form.division, form.district).map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Mouza Name *</label>
                <input
                  type="text"
                  required
                  value={form.mouzaName}
                  onChange={(e) => setForm((f) => ({ ...f, mouzaName: e.target.value }))}
                  placeholder="e.g. Badda / Ashulia"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">JL No.</label>
                <input
                  type="text"
                  value={form.jlNo}
                  onChange={(e) => setForm((f) => ({ ...f, jlNo: e.target.value }))}
                  placeholder="e.g. 42"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Khatian No.</label>
                <input
                  type="text"
                  value={form.khatianNo}
                  onChange={(e) => setForm((f) => ({ ...f, khatianNo: e.target.value }))}
                  placeholder="e.g. RS-1204 / BS-512"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Title (Optional)</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Ashulia RS Mouza Sheet 1"
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs"
              />
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-900">
                  Upload Mouza Image or PDF *
                </span>
                <select
                  value={form.fileType}
                  onChange={(e) => setForm((f) => ({ ...f, fileType: e.target.value as any }))}
                  className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-800"
                >
                  <option value="image">Image</option>
                  <option value="pdf">PDF</option>
                </select>
              </div>
              <input
                type="text"
                value={form.fileUrl.startsWith("data:") ? "[Uploaded File Ready]" : form.fileUrl}
                onChange={(e) => setForm((f) => ({ ...f, fileUrl: e.target.value }))}
                placeholder="Paste Image/PDF URL or upload file below..."
                className="h-10 w-full rounded-xl border border-indigo-200 bg-white px-3 text-xs"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50">
                <Upload className="h-4 w-4" />
                Choose Image or PDF File
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Mouza Map
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
