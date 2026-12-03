import { BestProperties } from "@/components/site/sections/BestProperties";
import { BusinessFeature } from "@/components/site/sections/BusinessFeature";
import { ShareProjectFeatures } from "@/components/site/sections/FeaturesSection";
import { TopOrganizationsSection } from "@/components/site/sections/TopOrganizationsSection";
import { PackagesSection } from "@/components/site/sections/PackagesSection";
import { PartnerNetworkSection } from "@/components/site/sections/PartnerNetworkSection";
import { Hero, StatsStrip } from "@/components/site/sections/Hero";
import { BusinessCategoriesSection } from "@/components/site/sections/BusinessCategoriesSection";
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
      <BusinessCategoriesSection />
      <FeaturedProjects />
      <TopOrganizationsSection />
      <PartnerNetworkSection />
      <PackagesSection placement="landing" />
      <ShareProjectFeatures />
      <ArchitectureServices />
      <BestProperties />
      <BusinessFeature />
      <BenefitsBento />
      <ReturnsCalculator />
      <TestimonialsCta />
    </div>
  );
}
