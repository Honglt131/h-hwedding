"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Gallery.module.css";

interface GalleryGridProps {
  images: string[];
}

const TOP_QUOTES = [
  "Forever & Always",
  "You & Me",
  "Endless Love",
  "Better Together",
  "Always Yours",
  "True Love Story",
];

const BOTTOM_QUOTES = [
  "20 . 12 . 2026",
  "Hoàng ♡ Hồng",
  "Written in the Stars",
  "Two Hearts, One Soul",
  "Made for Each Other",
  "Our Happily Ever After",
];

function TinyHeart() {
  return (
    <svg
      className={styles.accentHeart}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

export function GalleryGrid({ images }: GalleryGridProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [visibleCount, setVisibleCount] = useState(0);
  const [landscapeMap, setLandscapeMap] = useState<Record<string, boolean>>({});
  const startedRef = useRef(false);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;

    // Detect already-cached landscape images on mount
    const detected: Record<string, boolean> = {};
    el.querySelectorAll("img").forEach((img) => {
      const srcAttr = img.getAttribute("src");
      if (srcAttr && img.complete && img.naturalWidth > img.naturalHeight) {
        detected[srcAttr] = true;
      }
    });
    if (Object.keys(detected).length > 0) {
      requestAnimationFrame(() => {
        setLandscapeMap((prev) => ({ ...prev, ...detected }));
      });
    }

    let timer: ReturnType<typeof setInterval> | null = null;

    const startReveal = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      setVisibleCount(1);
      timer = setInterval(() => {
        setVisibleCount((prev) => {
          if (prev >= images.length) {
            if (timer) clearInterval(timer);
            return prev;
          }
          return prev + 1;
        });
      }, 780);
    };

    if (!("IntersectionObserver" in window)) {
      startReveal();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startReveal();
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timer) clearInterval(timer);
    };
  }, [images.length]);

  return (
    <div ref={gridRef} className={`portfolio-grids ${styles.grid}`}>
      {images.map((src, index) => {
        const isLandscape = Boolean(landscapeMap[src]);
        const topText = TOP_QUOTES[index % TOP_QUOTES.length];
        const bottomText = BOTTOM_QUOTES[index % BOTTOM_QUOTES.length];

        return (
          <div
            className={`grid ${styles.item} ${isLandscape ? styles.itemLandscape : ""} ${
              index < visibleCount ? styles.itemVisible : ""
            }`}
            key={src}
          >
            {isLandscape && (
              <div className={styles.accentLine}>
                <TinyHeart />
                <span>{topText}</span>
                <TinyHeart />
              </div>
            )}

            <div className="img-holder">
              <a href={src} className="fancybox" data-fancybox-group="gall-1">
                <img
                  src={src}
                  alt=""
                  className="img img-responsive"
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    if (img.naturalWidth > img.naturalHeight && !landscapeMap[src]) {
                      setLandscapeMap((prev) => ({ ...prev, [src]: true }));
                    }
                  }}
                />
                <div className="hover-content">
                  <i className="ti-plus" />
                </div>
              </a>
            </div>

            {isLandscape && (
              <div className={styles.accentLine}>
                <TinyHeart />
                <span>{bottomText}</span>
                <TinyHeart />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
