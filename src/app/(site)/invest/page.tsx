import type { Metadata } from "next";
import { InvestIntroSection } from "@/components/site/sections/InvestIntroSection";

export const metadata: Metadata = { title: "Invest | বিনিয়োগ করুন" };

export default function InvestPage() {
  return (
    <div className="mt-[68px]">
      <InvestIntroSection />
    </div>
  );
}
