import type { Metadata } from "next";
import { VideoIntroSection } from "@/components/site/sections/VideoIntroSection";

export const metadata: Metadata = { title: "Intro | পরিচিতি" };

export default function IntroPage() {
  return (
    <div className="mt-[68px]">
      <VideoIntroSection />
    </div>
  );
}
