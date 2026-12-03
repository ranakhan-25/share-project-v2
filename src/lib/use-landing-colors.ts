"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_LANDING_SECTION_COLORS,
  getPublicSiteSettings,
  SITE_SETTINGS_CHANGED_EVENT,
  type LandingSectionColorKey,
} from "@/lib/share-project-api";

export function useLandingSectionColors(): Record<LandingSectionColorKey, string> {
  const [colors, setColors] = useState<Record<LandingSectionColorKey, string>>(
    DEFAULT_LANDING_SECTION_COLORS,
  );

  useEffect(() => {
    let active = true;

    const load = (force = false) => {
      void getPublicSiteSettings(force).then((res) => {
        if (!active) return;
        if (res?.landingSectionColors) {
          setColors({
            ...DEFAULT_LANDING_SECTION_COLORS,
            ...res.landingSectionColors,
          });
        }
      });
    };

    load(false);
    const onChanged = () => load(true);
    window.addEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    return () => {
      active = false;
      window.removeEventListener(SITE_SETTINGS_CHANGED_EVENT, onChanged);
    };
  }, []);

  return colors;
}
