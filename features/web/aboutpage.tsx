import AboutHero from "@/features/web/about/about-hero";
import AmenitiesSection from "@/features/web/about/amenities-section";
import CTASection from "@/features/web/about/cta-section";
import StorySection from "@/features/web/about/story-section";
import WhyUsSection from "@/features/web/about/why-us-section";
import TestimonialsSection from "@/features/web/home/testimonials-section";
import AboutSection from "./home/about-section";

export default function AboutPage() {
  return (
    <main>
      <AboutHero />
      <AboutSection />
      <StorySection />
      <WhyUsSection />
      <AmenitiesSection />
      <TestimonialsSection />
      <CTASection />
    </main>
  );
}
