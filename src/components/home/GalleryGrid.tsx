"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./Gallery.module.css";

export type GalleryImage = { src: string; width: number; height: number };

interface GalleryGridProps {
  images: GalleryImage[];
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

const STAGGER_MS = 140; // gap between photos that come into view together
const MAX_WAIT_MS = 5000; // a photo still loading after this long fades in anyway

/** Grid column widths, so each device downloads a photo only as large as its cell. */
const SIZES = "(max-width: 575px) 50vw, (max-width: 991px) 33vw, 25vw";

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

/**
 * Each photo fades in once it has scrolled into view and finished loading, a beat after its
 * neighbours. Until then it carries `data-autoscroll-wait`, so the auto-scroll waits for it.
 */
export function GalleryGrid({ images }: GalleryGridProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState<boolean[]>(() => images.map(() => false));
  const onPhotoLoad = useRef<(index: number) => void>(() => {});

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const items = Array.from(grid.children) as HTMLElement[];
    const loaded = new Set<number>();
    const inView = new Set<number>();
    const queued = new Set<number>();
    const queue: number[] = [];
    const waits: ReturnType<typeof setTimeout>[] = [];
    let timer: ReturnType<typeof setTimeout> | null = null;

    const drain = () => {
      const next = queue.shift();
      if (next === undefined) {
        timer = null;
        return;
      }
      setRevealed((prev) => prev.map((value, i) => value || i === next));
      timer = setTimeout(drain, STAGGER_MS);
    };
    const tryReveal = (index: number) => {
      if (queued.has(index) || !inView.has(index) || !loaded.has(index)) return;
      queued.add(index);
      queue.push(index);
      if (!timer) drain();
    };
    const markLoaded = (index: number) => {
      loaded.add(index);
      tryReveal(index);
    };
    onPhotoLoad.current = markLoaded;

    // Photos served from the browser cache can finish before this effect runs.
    items.forEach((item, index) => {
      if (item.querySelector("img")?.complete) loaded.add(index);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = items.indexOf(entry.target as HTMLElement);
          observer.unobserve(entry.target);
          inView.add(index);
          waits.push(setTimeout(() => markLoaded(index), MAX_WAIT_MS));
          tryReveal(index);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    items.forEach((item) => observer.observe(item));

    return () => {
      observer.disconnect();
      waits.forEach(clearTimeout);
      if (timer) clearTimeout(timer);
      onPhotoLoad.current = () => {};
    };
  }, [images]);

  return (
    <div ref={gridRef} className={`portfolio-grids ${styles.grid}`}>
      {images.map(({ src, width, height }, index) => {
        const isLandscape = width > height;
        const visible = revealed[index];

        return (
          <div
            className={`grid ${styles.item} ${isLandscape ? styles.itemLandscape : ""} ${
              visible ? styles.itemVisible : ""
            }`}
            data-autoscroll-wait={visible ? undefined : ""}
            key={src}
          >
            {isLandscape && (
              <div className={styles.accentLine}>
                <TinyHeart />
                <span>{TOP_QUOTES[index % TOP_QUOTES.length]}</span>
                <TinyHeart />
              </div>
            )}

            <div className="img-holder">
              <a href={src} className="fancybox" data-fancybox-group="gall-1">
                <Image
                  src={src}
                  width={width}
                  height={height}
                  sizes={SIZES}
                  alt=""
                  className="img img-responsive"
                  onLoad={() => onPhotoLoad.current(index)}
                  onError={() => onPhotoLoad.current(index)}
                />
                <div className="hover-content">
                  <i className="ti-plus" />
                </div>
              </a>
            </div>

            {isLandscape && (
              <div className={styles.accentLine}>
                <TinyHeart />
                <span>{BOTTOM_QUOTES[index % BOTTOM_QUOTES.length]}</span>
                <TinyHeart />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
