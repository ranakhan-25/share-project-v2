"use client";

import Link from "next/link";

export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <img
      src="/image/logo.jpeg"
      alt="মালিকানা"
      style={{ height: size, width: "auto" }}
      className="rounded-lg object-contain"
    />
  );
}

export function Logo({
  href = "/",
  tone: _tone = "light",
  className = "",
}: {
  href?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <Link href={href} className={`group inline-flex items-center ${className}`}>
      <img
        src="/image/logo.jpeg"
        alt="মালিকানা"
        className="h-9 sm:h-10 w-auto rounded-lg object-contain transition-transform duration-300 group-hover:scale-105"
      />
    </Link>
  );
}
