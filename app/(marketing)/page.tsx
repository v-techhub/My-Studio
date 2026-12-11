import { Suspense } from "react";
import { SmoothScroll } from "@/components/marketing/smooth-scroll";
import { Navbar } from "@/components/marketing/navbar";
import {
  NavAuthAction,
  DefaultNavAuthCta,
} from "@/components/marketing/nav-auth-action";
import { HeroSection } from "@/components/marketing/hero-section";
import { LogoStrip } from "@/components/marketing/logo-strip";
import { BentoSection } from "@/components/marketing/bento-section";
import { QuoteSection } from "@/components/marketing/quote-section";
import { FeatureShowcase } from "@/components/marketing/feature-showcase";
import { SecurityGrowthSection } from "@/components/marketing/security-growth-section";
import { PricingSection } from "@/components/marketing/pricing-section";
import { TestimonialsSection } from "@/components/marketing/testimonials-section";
import { FaqSection } from "@/components/marketing/faq-section";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { Footer } from "@/components/marketing/footer";

export default function HomePage() {
  return (
    <SmoothScroll>
    <div className="min-h-screen bg-background text-foreground">
      {/* Continuous architectural vertical rails framing the entire page */}
      <div className="mx-auto min-h-screen max-w-6xl border-x border-border">
        <div className="pt-4">
          <Navbar
            authSlot={
              <Suspense fallback={<DefaultNavAuthCta />}>
                <NavAuthAction />
              </Suspense>
            }
          />
        </div>

        <main>
          <HeroSection />
          <LogoStrip />
          <BentoSection />
          <QuoteSection />
          <FeatureShowcase />
          <SecurityGrowthSection />
          <PricingSection />
          <TestimonialsSection />
          <FaqSection />
          <CtaBanner />
        </main>

        <Footer />
      </div>
    </div>
    </SmoothScroll>
  );
}
