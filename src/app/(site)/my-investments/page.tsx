"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getStoredAccessToken } from "@/lib/admin-auth/adminAuthStorage";
import { LogoMark } from "@/components/site/Logo";
import { showAlert } from "@/lib/swal";

export default function MyInvestmentsPage() {
  const router = useRouter();

  useEffect(() => {
    const token = getStoredAccessToken();
    if (!token) {
      void showAlert
        .warning("লগইন প্রয়োজন", "মাই ইনভেস্টমেন্ট দেখার জন্য আগে লগইন করুন।")
        .then(() => {
          router.replace("/login?redirect=/dashboard/my-investments");
        });
    } else {
      router.replace("/dashboard/my-investments");
    }
  }, [router]);

  return (
    <div className="grid min-h-[60vh] place-items-center bg-slate-50 pt-28">
      <div className="animate-float rounded-3xl bg-white p-4 ring-1 ring-slate-200">
        <LogoMark size={56} />
      </div>
    </div>
  );
}
