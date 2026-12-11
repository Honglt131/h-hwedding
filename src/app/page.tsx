import { CoupleSection } from "@/components/home/CoupleSection";
import { EventSection } from "@/components/home/EventSection";
import { FallingPetals } from "@/components/home/FallingPetals";
import { GallerySection } from "@/components/home/GallerySection";
import { GiftSection } from "@/components/home/GiftSection";
import { Hero } from "@/components/home/Hero";
import { Invitation } from "@/components/home/Invitation";
import { RsvpSection } from "@/components/home/RsvpSection";
import { StorySection } from "@/components/home/StorySection";
import { ThankYouSection } from "@/components/home/ThankYouSection";
import { AutoScroll } from "@/components/layout/AutoScroll";
import { Preloader } from "@/components/layout/Preloader";

export default function HomePage() {
  return (
    <div className="page-wrapper">
      <Preloader />
      <Invitation />
      <FallingPetals />
      <AutoScroll waitForInvitation />
      <Hero />
      <CoupleSection />
      <StorySection />
      <EventSection />
      <RsvpSection />
      <GiftSection />
      <GallerySection />
      <ThankYouSection />
    </div>
  );
}
