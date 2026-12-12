import { readdirSync } from "node:fs";
import path from "node:path";
import styles from "./Gallery.module.css";
import { GalleryGrid } from "./GalleryGrid";

const GALLERY_DIR = "assets/images/portfolio";
const STUDIO_FILES = new Set([
  "15.jpg",
  "17.jpg",
  "18.jpg",
  "19.jpg",
  "20.jpg",
  "21.jpg",
  "22.jpg",
  "23.jpg",
  "24.jpg",
  "25.jpg",
  "26.jpg",
  "27.jpg",
  "28.jpg",
  "29.jpg",
  "30.jpg",
]);

/** Interleave outdoor and studio photos so both styles alternate evenly in the grid. */
function galleryImages(): string[] {
  const all = readdirSync(path.join(process.cwd(), "public", GALLERY_DIR))
    .filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const outdoor = all.filter((f) => !STUDIO_FILES.has(f));
  const studio = all.filter((f) => STUDIO_FILES.has(f));

  const interleaved: string[] = [];
  const maxLen = Math.max(outdoor.length, studio.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < outdoor.length) interleaved.push(`/${GALLERY_DIR}/${outdoor[i]}`);
    if (i < studio.length) interleaved.push(`/${GALLERY_DIR}/${studio[i]}`);
  }
  return interleaved;
}

export function GallerySection() {
  const images = galleryImages();

  return (
    <section className={`wpo-portfolio-section section-padding ${styles.section}`} id="gallery">
      <h2 className="hidden">Album ảnh</h2>
      <div className="container-fluid">
        <div className="row">
          <div className="col-lg-12">
            <GalleryGrid images={images} />
          </div>
        </div>
      </div>
    </section>
  );
}
