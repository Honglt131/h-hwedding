import { RsvpSection } from "@/components/home/RsvpSection";
import { AutoScroll } from "@/components/layout/AutoScroll";
import { Preloader } from "@/components/layout/Preloader";
import { CoupleSection } from "@/components/web-goc/CoupleSection";
import { EventSection } from "@/components/web-goc/EventSection";
import { GallerySection } from "@/components/web-goc/GallerySection";
import { Hero } from "@/components/web-goc/Hero";
import { StorySection } from "@/components/web-goc/StorySection";

// The home page as it was at commit fa1a371, before the photos were replaced.
export default function OriginalHomePage() {
  return (
    <div className="page-wrapper">
      <Preloader />
      <AutoScroll />
      <Hero />
      <CoupleSection />
      <StorySection />
      <EventSection />
      <RsvpSection />
      <GallerySection />
    </div>
  );
}
