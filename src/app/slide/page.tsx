import { readdirSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { WeddingSlideshow } from "@/components/slide/WeddingSlideshow";

export const metadata: Metadata = {
  title: "Phạm Hoàng & Lê Hồng – Slide Trình Chiếu Tiệc Cưới",
};

function getPortfolioPhotos(): string[] {
  const dir = "assets/images/portfolio";
  return readdirSync(path.join(process.cwd(), "public", dir))
    .filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((file) => `/${dir}/${file}`);
}

export default function SlidePage() {
  const photos = getPortfolioPhotos();
  return <WeddingSlideshow photos={photos} />;
}
