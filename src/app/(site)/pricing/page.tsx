import type { Metadata } from "next";
import { PageHero } from "@/components/site/sections/PageHero";
import { PackagesSection } from "@/components/site/sections/PackagesSection";

export const metadata: Metadata = { title: "Pricing | প্রাইসিং" };

export default function PricingPage() {
  return (
    <>
      <PageHero
        variant="features"
        eyebrow={{ bn: "প্রাইসিং", en: "Pricing" }}
        title={{ bn: "স্বচ্ছ ও সাশ্রয়ী", en: "Simple & transparent" }}
        highlight={{ bn: "প্যাকেজ প্ল্যান", en: "pricing plans" }}
        subtitle={{
          bn: "আপনার প্রয়োজন অনুযায়ী সঠিক প্যাকেজ বেছে নিন এবং ফেভারিট, তুলনা ও ভিউয়ার ট্র্যাকিং সুবিধা উপভোগ করুন।",
          en: "Choose the right plan for your needs and unlock favorites, project comparison, and viewer analytics.",
        }}
      />
      <PackagesSection placement="pricing" />
    </>
  );
}
