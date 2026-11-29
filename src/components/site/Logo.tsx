"use client";

import Link from "next/link";

export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <img
      src="/image/logo.jpeg"
      alt="মালিকানা"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="rounded-xl object-contain"
    />
  );
}

export function Logo({
  href = "/",
  tone = "light",
  className = "",
}: {
  href?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <Link href={href} className={`group inline-flex items-center gap-2.5 ${className}`}>
      <span className="transition-transform duration-500 group-hover:scale-105">
        <LogoMark />
      </span>
      <span
        className={`text-[19px] font-bold tracking-tight ${
          tone === "light" ? " text-slate-900" : "text-white"
        }`}
      >
        মালি<span className="text-emerald-500">কানা</span>
      </span>
    </Link>
  );
}
