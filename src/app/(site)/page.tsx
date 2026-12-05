import { BestProperties } from "@/components/site/sections/BestProperties";
import { BusinessFeature } from "@/components/site/sections/BusinessFeature";
import { ShareProjectFeatures } from "@/components/site/sections/FeaturesSection";
import { InvestorBenefitsSection } from "@/components/site/sections/InvestorBenefitsSection";
import { RentalIncomeSection } from "@/components/site/sections/RentalIncomeSection";
import { PartnerAudienceSection } from "@/components/site/sections/PartnerAudienceSection";
import { BuyerAudienceSection } from "@/components/site/sections/BuyerAudienceSection";
import { TopOrganizationsSection } from "@/components/site/sections/TopOrganizationsSection";
import { PackagesSection } from "@/components/site/sections/PackagesSection";
import { PartnerNetworkSection } from "@/components/site/sections/PartnerNetworkSection";
import { Hero, StatsStrip } from "@/components/site/sections/Hero";
import { BusinessCategoriesSection } from "@/components/site/sections/BusinessCategoriesSection";
import { GallerySection } from "@/components/site/sections/GallerySection";
import { InvestIntroSection } from "@/components/site/sections/InvestIntroSection";
import { InquiryFormSection } from "@/components/site/sections/InquiryFormSection";
import { VideoIntroSection } from "@/components/site/sections/VideoIntroSection";
import { TrustedDeveloperSection } from "@/components/site/sections/TrustedDeveloperSection";
import {
  BenefitsBento,
  FeaturedProjects,
  HowItWorks,
  ReturnsCalculator,
  TestimonialsCta,
} from "@/components/site/sections/HomeSections";

import ArchitectureServices from "@/components/ui/ArchitectureServices";

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto">
      <Hero />
      <StatsStrip />
      {/* <PartnerNetworkSection /> */}
      <BusinessCategoriesSection />
      <FeaturedProjects />
      <GallerySection />
      <InvestIntroSection />
      <InquiryFormSection />
      <VideoIntroSection />
      <InvestorBenefitsSection />
      <TopOrganizationsSection />
      <ArchitectureServices />
      <PartnerAudienceSection />
      <BuyerAudienceSection />


      <RentalIncomeSection />

      <PackagesSection placement="landing" />
      <ShareProjectFeatures />


      <BusinessFeature />
      {/* <BenefitsBento /> */}
      {/* <ReturnsCalculator /> */}
      <TestimonialsCta />
      <HowItWorks />
      <TrustedDeveloperSection />
    </div>
  );
}
