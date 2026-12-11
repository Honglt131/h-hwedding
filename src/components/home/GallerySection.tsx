import { readdirSync } from "node:fs";
import path from "node:path";
import styles from "./Gallery.module.css";
import galleryFocus from "./gallery-focus.json";

const GALLERY_DIR = "assets/images/portfolio";

/** Per-photo `object-position` that keeps the people inside the 3:4 crop (scripts/gallery-focus.swift). */
const FOCUS: Record<string, string> = galleryFocus;

/** Every image in public/assets/images/portfolio, in file-name order (1, 2, … 10, 11). */
function galleryImages(): { src: string; focus?: string }[] {
  return readdirSync(path.join(process.cwd(), "public", GALLERY_DIR))
    .filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((file) => ({ src: `/${GALLERY_DIR}/${file}`, focus: FOCUS[file] }));
}

// To add photos, drop them into public/assets/images/portfolio, then run `npm run gallery:focus`
// so landscape shots stay framed on the people rather than on the middle of the photo.
export function GallerySection() {
  return (
    <section className={`wpo-portfolio-section section-padding ${styles.section}`} id="gallery">
      <h2 className="hidden">Album ảnh</h2>
      <div className="container-fluid">
        <div className="row">
          <div className="col-lg-12">
            <div className={`portfolio-grids ${styles.grid}`}>
              {galleryImages().map(({ src, focus }) => (
                <div className={`grid ${styles.item}`} key={src}>
                  <div className="img-holder">
                    <a href={src} className="fancybox" data-fancybox-group="gall-1">
                      <img
                        src={src}
                        alt=""
                        className="img img-responsive"
                        style={focus ? { objectPosition: focus } : undefined}
                      />
                      <div className="hover-content">
                        <i className="ti-plus" />
                      </div>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
