import type { Metadata } from "next";
import { InquiryFormSection } from "@/components/site/sections/InquiryFormSection";

export const metadata: Metadata = { title: "Inquiry | অনুসন্ধান" };

export default function InquiryPage() {
  return (
    <div className="mt-[68px]">
      <InquiryFormSection />
    </div>
  );
}
