// Snapshot of src/components/home/GallerySection.tsx at commit fa1a371 (original photos) — served at /web-goc.
import { readdirSync } from "node:fs";
import path from "node:path";
import styles from "@/components/home/Gallery.module.css";

const GALLERY_DIR = "assets/web-goc/images/portfolio";

/** Every image in public/assets/web-goc/images/portfolio, in file-name order (1, 2, … 6). */
function galleryImages(): string[] {
  return readdirSync(path.join(process.cwd(), "public", GALLERY_DIR))
    .filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((file) => `/${GALLERY_DIR}/${file}`);
}

export function GallerySection() {
  return (
    <section className={`wpo-portfolio-section section-padding ${styles.section}`} id="gallery">
      <h2 className="hidden">Album ảnh</h2>
      <div className="container-fluid">
        <div className="row">
          <div className="col-lg-12">
            <div className={`portfolio-grids ${styles.grid}`}>
              {galleryImages().map((src) => (
                <div className={`grid ${styles.item}`} key={src}>
                  <div className="img-holder">
                    <a href={src} className="fancybox" data-fancybox-group="gall-1">
                      <img src={src} alt="" className="img img-responsive" />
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
