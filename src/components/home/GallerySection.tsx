import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import styles from "./Gallery.module.css";
import { GalleryGrid, type GalleryImage } from "./GalleryGrid";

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

/** Pixel size read from a JPEG or PNG header, so the grid can reserve each photo's space before it loads. */
function imageSize(file: string): { width: number; height: number } | null {
  const buf = readFileSync(file);
  if (buf.readUInt32BE(0) === 0x89504e47) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    if (marker === 0xff) {
      i += 1; // fill byte
      continue;
    }
    // Start-of-frame markers carry the size; C4 (Huffman), C8 and CC (arithmetic coding) do not.
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

/** Interleave outdoor and studio photos so both styles alternate evenly in the grid. */
function galleryImages(): GalleryImage[] {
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
  return interleaved.map((src) => ({
    src,
    // Unknown formats fall back to the album's usual 2:3 portrait; the browser corrects it on load.
    ...(imageSize(path.join(process.cwd(), "public", src)) ?? { width: 1064, height: 1600 }),
  }));
}

export function GallerySection() {
  const images = galleryImages();

  return (
    <section className={`wpo-portfolio-section section-padding ${styles.section}`} id="gallery" data-autoscroll-pace="0.6">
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
