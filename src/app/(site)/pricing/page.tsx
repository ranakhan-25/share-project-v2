import type { Metadata } from "next";
import { PricingHero } from "@/components/site/sections/PricingHero";
import { PackagesSection } from "@/components/site/sections/PackagesSection";

export const metadata: Metadata = { title: "Pricing | প্রাইসিং" };

export default function PricingPage() {
  return (
    <>
      <PricingHero />
      <PackagesSection placement="pricing" />
    </>
  );
}
