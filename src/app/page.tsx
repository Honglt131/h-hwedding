import { CoupleSection } from "@/components/home/CoupleSection";
import { EventSection } from "@/components/home/EventSection";
import { GallerySection } from "@/components/home/GallerySection";
import { Hero } from "@/components/home/Hero";
import { RsvpSection } from "@/components/home/RsvpSection";
import { StorySection } from "@/components/home/StorySection";
import { AutoScroll } from "@/components/layout/AutoScroll";
import { Preloader } from "@/components/layout/Preloader";

export default function HomePage() {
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
