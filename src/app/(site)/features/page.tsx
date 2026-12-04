import type { Metadata } from "next";
import { FeatureGrid, LifecycleTabs, SecurityCta } from "@/components/site/sections/FeaturesSections";
import { FeaturesLandTools } from "@/components/site/sections/FeaturesLandTools";
import { FeaturedProjects } from "@/components/site/sections/HomeSections";

export const metadata: Metadata = { title: "Features | ফিচার" };

export default function FeaturesPage() {
  return (
    <div className="pt-16">
      <FeaturesLandTools />
      <FeatureGrid />
      <LifecycleTabs />
      <SecurityCta />
    </div>
  );
}
