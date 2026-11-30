"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Loader2, Mail, ShieldCheck } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Logo } from "@/components/site/Logo";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5002").replace(/\/+$/, "");

export default function ForgotPasswordPage() {
  const { t } = useLang();
  const [step, setStep] = useState<"email" | "otp" | "password" | "done">("email");
  const [userType, setUserType] = useState<"buyer" | "seller">("buyer");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const handleSendOtp = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setError("");
    setInfoMsg("");
    if (!email.trim()) {
      setError(t({ bn: "আপনার ইমেইল দিন।", en: "Please enter your email." }));
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/realbizpro/api/v1/share-user/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: email.trim(), userType }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(payload?.message || `Failed (${res.status})`);
      }
      const devOtp = payload?.data?.devOtp || payload?.devOtp;
      setSecondsLeft(180);
      setInfoMsg(
        devOtp
          ? `${payload?.data?.message || payload?.message || "OTP sent!"} (Dev OTP: ${devOtp})`
          : payload?.data?.message || payload?.message || t({ bn: "ইমেইলে ৪ ডিজিটের OTP পাঠানো হয়েছে।", en: "4-digit OTP sent to your email." }),
      );
      setStep("otp");
    } catch (err: any) {
      setError(err?.message || "Could not send OTP.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^\d{4}$/.test(otp.trim())) {
      setError(t({ bn: "৪ ডিজিটের সঠিক OTP দিন।", en: "Please enter the 4-digit numeric OTP." }));
      return;
    }
    if (secondsLeft <= 0) {
      setError(t({ bn: "OTP-এর ৩ মিনিটের মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার পাঠান।", en: "OTP expired after 3 minutes. Please resend." }));
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/realbizpro/api/v1/share-user/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: email.trim(), userType, otp: otp.trim() }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(payload?.message || `Invalid OTP (${res.status})`);
      }
      setStep("password");
    } catch (err: any) {
      setError(err?.message || "OTP verification failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 8) {
      setError(t({ bn: "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।", en: "Password must be at least 8 characters." }));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t({ bn: "নতুন পাসওয়ার্ড ও কনফার্ম পাসওয়ার্ড মিলছে না।", en: "Passwords do not match." }));
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/realbizpro/api/v1/share-user/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          userType,
          otp: otp.trim(),
          password: newPassword,
        }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(payload?.message || `Reset failed (${res.status})`);
      }
      setStep("done");
    } catch (err: any) {
      setError(err?.message || "Could not reset password.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10";

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-ink-950 px-4 py-10">
      <div className="bg-grid absolute inset-0 opacity-60" />
      <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-emerald-500/20 blur-[120px]" />
      <div className="relative w-full max-w-md rounded-[32px] border border-white/10 bg-white p-6 shadow-[0_40px_120px_-20px_rgba(0,0,0,.7)] sm:p-9">
        <div className="mb-7 flex items-center justify-between">
          <Logo />
          <Link
            href="/login"
            className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        {step === "done" ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              {t({ bn: "পাসওয়ার্ড আপডেট হয়েছে!", en: "Password Updated!" })}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {t({
                bn: "আপনার নতুন পাসওয়ার্ড সেভ হয়েছে। এখন লগইন করতে পারেন।",
                en: "Your password has been updated. You can now log in with your new password.",
              })}
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-ink-950 px-6 py-3 text-sm font-semibold text-white hover:bg-ink-800"
            >
              {t({ bn: "লগইনে যান", en: "Go to Login" })}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : step === "email" ? (
          <>
            <h1 className="text-2xl font-bold text-slate-900">
              {t({ bn: "পাসওয়ার্ড পুনরুদ্ধার", en: "Forgot Password" })}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              {t({
                bn: "অ্যাকাউন্টের ধরন সিলেক্ট করে আপনার ইমেইল দিন। ইমেইলে ৪ ডিজিটের OTP পাঠানো হবে (মেয়াদ ৩ মিনিট)।",
                en: "Select account type and enter your email. A 4-digit OTP (valid for 3 minutes) will be sent.",
              })}
            </p>

            <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t({ bn: "অ্যাকাউন্টের ধরন", en: "Account Type" })}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {(["buyer", "seller"] as const).map((type) => (
                    <label
                      key={type}
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-bold transition ${
                        userType === type
                          ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <input
                        type="radio"
                        name="userType"
                        value={type}
                        checked={userType === type}
                        onChange={() => setUserType(type)}
                        className="accent-emerald-600"
                      />
                      {type === "buyer"
                        ? t({ bn: "বায়ার (Buyer)", en: "Buyer Account" })
                        : t({ bn: "সেলার (Seller)", en: "Seller Account" })}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t({ bn: "ইমেইল ঠিকানা", en: "Email Address" })}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-ink-950 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {t({ bn: "OTP পাঠান", en: "Send 4-Digit OTP" })}
              </button>
            </form>
          </>
        ) : step === "otp" ? (
          <>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              {userType === "buyer" ? "Buyer Account" : "Seller Account"}
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-900">
              {t({ bn: "৪-ডিজিট OTP যাচাই", en: "Verify 4-Digit OTP" })}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              {t({
                bn: `${email} ঠিকানায় পাঠানো ৪ ডিজিটের OTP কোডটি দিন।`,
                en: `Enter the 4-digit OTP sent to ${email}.`,
              })}
            </p>
            {infoMsg && (
              <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                {infoMsg}
              </p>
            )}

            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600">
                    {t({ bn: "৪-ডিজিট OTP কোড", en: "4-Digit OTP" })}
                  </span>
                  <span className={`font-bold ${secondsLeft > 0 ? "text-emerald-600" : "text-rose-600"}`}>
                    {secondsLeft > 0
                      ? t({ bn: `মেয়াদ বাকি: ${formatTimer(secondsLeft)}`, en: `Expires in ${formatTimer(secondsLeft)}` })
                      : t({ bn: "মেয়াদ শেষ!", en: "Expired!" })}
                  </span>
                </div>
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="1234"
                  className={`${inputClass} text-center text-2xl font-extrabold tracking-[0.55em]`}
                />
              </div>

              {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-ink-950 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {t({ bn: "OTP যাচাই করুন", en: "Verify OTP" })}
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setError("");
                  }}
                  className="font-semibold text-slate-500 hover:text-slate-800"
                >
                  {t({ bn: "ইমেইল পরিবর্তন করুন", en: "Change email" })}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSendOtp()}
                  className="font-bold text-emerald-600 hover:underline disabled:opacity-50"
                >
                  {t({ bn: "আবার OTP পাঠান", en: "Resend OTP" })}
                </button>
              </div>
            </form>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-slate-900">
              {t({ bn: "নতুন পাসওয়ার্ড সেট করুন", en: "Set New Password" })}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              {t({
                bn: "আপনার অ্যাকাউন্টের জন্য কমপক্ষে ৮ অক্ষরের নতুন পাসওয়ার্ড দিন।",
                en: "Enter a new password of at least 8 characters.",
              })}
            </p>
            <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t({ bn: "নতুন পাসওয়ার্ড", en: "New Password" })}
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    type="password"
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t({ bn: "কনফার্ম পাসওয়ার্ড", en: "Confirm Password" })}
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    type="password"
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {t({ bn: "পাসওয়ার্ড আপডেট করুন", en: "Update Password" })}
              </button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-sm text-slate-500">
          {t({ bn: "মনে পড়েছে?", en: "Remembered?" })}{" "}
          <Link href="/login" className="font-semibold text-emerald-600">
            {t({ bn: "লগইন", en: "Login" })}
          </Link>
        </p>
      </div>
    </main>
  );
}
