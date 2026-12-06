import { BusinessFeature } from "@/components/site/sections/BusinessFeature";
import { ShareProjectFeatures } from "@/components/site/sections/FeaturesSection";
import { InvestorBenefitsSection } from "@/components/site/sections/InvestorBenefitsSection";
import { RentalIncomeSection } from "@/components/site/sections/RentalIncomeSection";
import { PartnerAudienceSection } from "@/components/site/sections/PartnerAudienceSection";
import { BuyerAudienceSection } from "@/components/site/sections/BuyerAudienceSection";
import { TopOrganizationsSection } from "@/components/site/sections/TopOrganizationsSection";
import { PackagesSection } from "@/components/site/sections/PackagesSection";
import { Hero, StatsStrip } from "@/components/site/sections/Hero";
import { BusinessCategoriesSection } from "@/components/site/sections/BusinessCategoriesSection";
import { PlatformStatsSection } from "@/components/site/sections/PlatformStatsSection";
import { GallerySection } from "@/components/site/sections/GallerySection";
import { InvestIntroSection } from "@/components/site/sections/InvestIntroSection";
import { InquiryFormSection } from "@/components/site/sections/InquiryFormSection";
import { VideoIntroSection } from "@/components/site/sections/VideoIntroSection";
import { TrustedDeveloperSection } from "@/components/site/sections/TrustedDeveloperSection";
import {
  FeaturedProjects,
  HowItWorks,
  TestimonialsCta,
} from "@/components/site/sections/HomeSections";

import ArchitectureServices from "@/components/ui/ArchitectureServices";
import { Reveal } from "@/components/ui/Reveal";

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto">
      <Reveal variant="zoom" duration={0.7} className="w-full">
        <Hero />
      </Reveal>
      <Reveal variant="up" duration={0.7} className="w-full">
        <StatsStrip />
      </Reveal>
      <Reveal variant="left" duration={0.7} className="w-full">
        <BusinessCategoriesSection />
      </Reveal>
      <Reveal variant="right" duration={0.7} className="w-full">
        <PlatformStatsSection />
      </Reveal>
      <Reveal variant="up" duration={0.7} className="w-full">
        <FeaturedProjects />
      </Reveal>
      <Reveal variant="left" duration={0.7} className="w-full">
        <TopOrganizationsSection />
      </Reveal>
      <Reveal variant="right" duration={0.7} className="w-full">
        <GallerySection />
      </Reveal>
      <Reveal variant="left" duration={0.7} className="w-full">
        <InvestIntroSection />
      </Reveal>
      <Reveal variant="right" duration={0.7} className="w-full">
        <InquiryFormSection />
      </Reveal>
      <Reveal variant="zoom" duration={0.7} className="w-full">
        <VideoIntroSection />
      </Reveal>
      <Reveal variant="up" duration={0.7} className="w-full">
        <InvestorBenefitsSection />
      </Reveal>

      <Reveal variant="fade" duration={0.7} className="w-full">
        <ArchitectureServices />
      </Reveal>
      <Reveal variant="right" duration={0.7} className="w-full">
        <PartnerAudienceSection />
      </Reveal>
      <Reveal variant="left" duration={0.7} className="w-full">
        <BuyerAudienceSection />
      </Reveal>
      <Reveal variant="zoom" duration={0.7} className="w-full">
        <RentalIncomeSection />
      </Reveal>
      <Reveal variant="up" duration={0.7} className="w-full">
        <PackagesSection placement="landing" />
      </Reveal>
      <Reveal variant="right" duration={0.7} className="w-full">
        <ShareProjectFeatures />
      </Reveal>
      <Reveal variant="left" duration={0.7} className="w-full">
        <BusinessFeature />
      </Reveal>
      <Reveal variant="zoom" duration={0.7} className="w-full">
        <HowItWorks />
      </Reveal>
      <Reveal variant="up" duration={0.7} className="w-full">
        <TrustedDeveloperSection />
      </Reveal>
      <Reveal variant="up" duration={0.7} className="w-full">
        <TestimonialsCta />
      </Reveal>
    </div>
  );
}
