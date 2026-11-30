"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import api from "@/lib/api";
import { useLang } from "@/lib/i18n";

export function ChangePasswordCard({ className = "" }: { className?: string }) {
  const { t } = useLang();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!currentPassword) {
      setError(t({ bn: "পুরনো পাসওয়ার্ড দিন।", en: "Please enter your current password." }));
      return;
    }
    if (newPassword.length < 8) {
      setError(t({ bn: "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।", en: "New password must be at least 8 characters." }));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t({ bn: "নতুন পাসওয়ার্ড ও কনফার্ম পাসওয়ার্ড মিলছে না।", en: "New password and confirm password do not match." }));
      return;
    }
    setSaving(true);
    try {
      await api.post("/realbizpro/api/v1/share-user/change-password", {
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success(t({ bn: "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!", en: "Password changed successfully!" }));
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        t({ bn: "পাসওয়ার্ড পরিবর্তন করা যায়নি।", en: "Could not change password." });
      setError(String(msg));
      toast.error(String(msg));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4 ${className}`}
    >
      <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
          <KeyRound className="h-4.5 w-4.5" />
        </span>
        <div>
          <h3 className="text-base font-bold text-slate-900">
            {t({ bn: "পাসওয়ার্ড পরিবর্তন করুন", en: "Change Password" })}
          </h3>
          <p className="text-xs text-slate-500">
            {t({
              bn: "নিরাপত্তার জন্য আপনার বর্তমান পাসওয়ার্ড দিয়ে নতুন পাসওয়ার্ড সেট করুন।",
              en: "Enter your current password to set a new password.",
            })}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            {t({ bn: "পুরনো পাসওয়ার্ড", en: "Old Password" })}
          </label>
          <div className="relative">
            <input
              type={showCurrent ? "text" : "password"}
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-9 text-xs outline-none focus:border-emerald-500 focus:bg-white"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              {showCurrent ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            {t({ bn: "নতুন পাসওয়ার্ড", en: "New Password" })}
          </label>
          <div className="relative">
            <input
              type={showNew ? "text" : "password"}
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 8 chars"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-9 text-xs outline-none focus:border-emerald-500 focus:bg-white"
            />
            <button
              type="button"
              onClick={() => setShowNew((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              {showNew ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            {t({ bn: "কনফার্ম পাসওয়ার্ড", en: "Confirm Password" })}
          </label>
          <input
            type={showNew ? "text" : "password"}
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-emerald-500 focus:bg-white"
          />
        </div>
      </div>

      {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">{error}</p>}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
          {t({ bn: "পাসওয়ার্ড আপডেট করুন", en: "Update Password" })}
        </button>
      </div>
    </form>
  );
}
