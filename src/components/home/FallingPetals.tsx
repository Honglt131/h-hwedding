import type { CSSProperties } from "react";
import styles from "./FallingPetals.module.css";

const COUNT = 18;

/**
 * Rose and blush pinks that sit with the theme's dusty rose (#C8A898): [light, deep] per petal.
 * Deep enough to read against the cream and white backgrounds.
 */
const COLORS: [string, string][] = [
  ["#fbd3da", "#ec97a8"],
  ["#f9c9d2", "#e3899b"],
  ["#f6d2c6", "#d99a88"],
  ["#fde0e4", "#f2a9b6"],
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

const random = mulberry32(20261215);
const between = (min: number, max: number) => min + random() * (max - min);

const PETALS = Array.from({ length: COUNT }, (_, i) => {
  const fall = between(11, 19);
  const [light, deep] = COLORS[i % COLORS.length];
  return {
    "--left": `${((i + between(0.1, 0.9)) / COUNT) * 100}%`,
    "--size": `${between(14, 24).toFixed(1)}px`,
    "--fall": `${fall.toFixed(1)}s`,
    // Negative delay: every petal is already mid-air when the page appears.
    "--delay": `${(-random() * fall).toFixed(1)}s`,
    "--drift": `${between(-90, 90).toFixed(0)}px`,
    "--sway": `${between(18, 45).toFixed(0)}px`,
    "--sway-time": `${between(2.6, 4.8).toFixed(1)}s`,
    "--spin-time": `${between(3, 6.5).toFixed(1)}s`,
    "--opacity": between(0.8, 0.98).toFixed(2),
    "--light": light,
    "--deep": deep,
  } as CSSProperties;
});

/** Petals drifting down over the whole page: CSS-only, never catches clicks, off for reduced motion. */
export function FallingPetals() {
  return (
    <div className={styles.layer} aria-hidden="true">
      {PETALS.map((style, i) => (
        <span key={i} className={styles.petal} style={style}>
          <span className={styles.sway}>
            <span className={styles.shape} />
          </span>
        </span>
      ))}
    </div>
  );
}
