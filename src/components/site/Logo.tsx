"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getPublicSiteSettings, SITE_SETTINGS_CHANGED_EVENT } from "@/lib/share-project-api";

function useDynamicLogo() {
  const [logoUrl, setLogoUrl] = useState("/image/logo.jpeg");
  useEffect(() => {
    let active = true;
    const load = (force = false) => {
      void getPublicSiteSettings(force).then((s) => {
        if (active && s.siteLogoUrl) setLogoUrl(s.siteLogoUrl);
      });
    };
    load();
    const onChanged = () => load(true);
    window.addEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    return () => {
      active = false;
      window.removeEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    };
  }, []);
  return logoUrl;
}

export function LogoMark({ size = 40 }: { size?: number }) {
  const logoUrl = useDynamicLogo();
  return (
    <img
      src={logoUrl}
      alt="মালিকানা"
      onError={(e) => {
        e.currentTarget.src = "/image/logo.jpeg";
      }}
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
  const logoUrl = useDynamicLogo();
  return (
    <Link href={href} className={`group inline-flex items-center ${className}`}>
      <img
        src={logoUrl}
        alt="মালিকানা"
        onError={(e) => {
          e.currentTarget.src = "/image/logo.jpeg";
        }}
        className="h-9 sm:h-10 w-auto rounded-lg object-contain transition-transform duration-300 group-hover:scale-105"
      />
    </Link>
  );
}
