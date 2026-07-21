import AboutSection from "@/features/web/home/about-section";
import GallerySection from "@/features/web/home/gallery-section";
import HeroSection from "@/features/web/home/hero-section";
import KifaruExperience from "@/features/web/home/kifaru-experience";
import PropertySection from "@/features/web/home/property-section";
import TeamSection from "@/features/web/home/team-section";
import TestimonialsSection from "@/features/web/home/testimonials-section";

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <PropertySection />
      <KifaruExperience />
      <AboutSection />
      <TeamSection />
      <GallerySection />
      <TestimonialsSection />
    </main>
  );
}
