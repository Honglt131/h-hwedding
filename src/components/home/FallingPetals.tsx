"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import styles from "./FallingPetals.module.css";

const COUNT = 18;
const PHONE_COUNT = 12;

/** Rose and blush pinks that sit with the theme's dusty rose (#C8A898): [light, deep] per gradient. */
const COLORS: [string, string][] = [
  ["#fde2e7", "#ec97a8"],
  ["#fbd6dd", "#e3899b"],
  ["#f9e0d6", "#d99a88"],
  ["#fff0f2", "#f2a9b6"],
];

/** Two petal outlines (viewBox 0 0 20 24): a cherry-blossom petal with its notch, a rounded rose petal. */
const SHAPES = [
  "M10 24C4.5 19.5 1 13.5 1.6 8.2 2.1 3.6 5.4 1 7.6 1.6 8.8 1.9 9.6 3 10 4.1 10.4 3 11.2 1.9 12.4 1.6 14.6 1 17.9 3.6 18.4 8.2 19 13.5 15.5 19.5 10 24Z",
  "M10 24C4 19.8.8 13.8 1.4 8.4 2 3.4 6 .6 10 .6S18 3.4 18.6 8.4C19.2 13.8 16 19.8 10 24Z",
];

/** Small seeded PRNG: the same petals on the server and in the browser, so no hydration mismatch. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const seeded = mulberry32(20261215);
const between = (min: number, max: number, rnd = seeded) => min + rnd() * (max - min);

/**
 * Each petal has a depth (0 far .. 1 near). Near petals are bigger, more opaque, fall faster and
 * slide more when the page scrolls; far ones are small, faint and slow. Sorted far to near so near
 * petals are drawn on top.
 */
const PETALS = Array.from({ length: COUNT }, (_, i) => {
  const depth = seeded();
  return {
    depth,
    shape: i % SHAPES.length,
    color: i % COLORS.length,
    style: {
      "--size": `${(10 + depth * 14).toFixed(1)}px`,
      "--opacity": (0.5 + depth * 0.45).toFixed(2),
      "--sway": `${between(12, 34).toFixed(0)}px`,
      "--sway-time": `${between(2.8, 5.2).toFixed(1)}s`,
      "--tumble-time": `${between(3.2, 6.4).toFixed(1)}s`,
      "--tilt": `${between(0, 360).toFixed(0)}deg`,
    } as CSSProperties,
  };
}).sort((a, b) => a.depth - b.depth);

/**
 * Petals drifting down over the whole page. They live in the space in front of the page rather
 * than on the glass: when the page scrolls they slide with it a little (near ones more than far
 * ones) and ease to a stop, and any petal that leaves the screen comes back on the other side.
 * Never catches clicks; off for reduced motion.
 */
export function FallingPetals() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const count = width < 576 ? PHONE_COUNT : COUNT;
    const nodes = Array.from(layer.querySelectorAll<HTMLElement>("[data-petal]"));

    const petals = nodes.map((node, i) => {
      const { depth } = PETALS[i];
      node.style.display = i < count ? "" : "none";
      return {
        node,
        active: i < count,
        x: Math.random() * width,
        y: Math.random() * height,
        fall: 32 + depth * 60 + Math.random() * 12, // px per second
        drift: (Math.random() - 0.5) * 24, // px per second, sideways
        // Share of the page's scroll the petal follows. Kept small enough that while the page
        // auto-scrolls (250 px/s) every petal still falls instead of floating upwards.
        parallax: 0.05 + depth * 0.15,
      };
    });

    let lastScroll = window.scrollY;
    let pendingScroll = 0; // scroll not yet passed on to the petals, eased in over a few frames
    const onScroll = () => {
      pendingScroll += window.scrollY - lastScroll;
      lastScroll = window.scrollY;
    };
    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
    };

    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      const scrolled = pendingScroll * (1 - Math.exp(-dt * 7)); // ~150 ms ease
      pendingScroll -= scrolled;

      for (const p of petals) {
        if (!p.active) continue;
        p.y += p.fall * dt - scrolled * p.parallax;
        p.x += p.drift * dt;
        // Off the bottom: back in at the top (and the other way round when scrolling down fast).
        if (p.y > height + 60) {
          p.y = -50;
          p.x = Math.random() * width;
        } else if (p.y < -80) {
          p.y = height + 40;
          p.x = Math.random() * width;
        }
        if (p.x < -60) p.x = width + 40;
        else if (p.x > width + 60) p.x = -40;
        p.node.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      }
      frame = requestAnimationFrame(step);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    frame = requestAnimationFrame(step);
    layer.dataset.ready = "true";

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div ref={layerRef} className={styles.layer} aria-hidden="true">
      <svg className={styles.defs} width="0" height="0" focusable="false">
        <defs>
          {COLORS.map(([light, deep], i) => (
            <linearGradient key={i} id={`petal-gradient-${i}`} x1="0.3" y1="0" x2="0.6" y2="1">
              <stop offset="0" stopColor={light} />
              <stop offset="1" stopColor={deep} />
            </linearGradient>
          ))}
        </defs>
      </svg>
      {PETALS.map((petal, i) => (
        <span key={i} data-petal="" className={styles.petal} style={petal.style}>
          <span className={styles.sway}>
            <span className={styles.tilt}>
              <svg className={styles.shape} viewBox="0 0 20 24" focusable="false">
                <path d={SHAPES[petal.shape]} fill={`url(#petal-gradient-${petal.color})`} />
                <path d="M10 22.5C9.6 16 9.8 9.5 10 5" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.6" fill="none" />
              </svg>
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}
