"use client";

import { useEffect } from "react";

const SPEED = 250; // px per second
const START_DELAY = 2000; // lets the preloader finish first
const TOUCH_RESUME_DELAY = 2000;

/**
 * Scrolls the page down by itself. It holds still while the mouse is over the page, a finger is
 * on the screen or a form field has focus, and carries on from wherever the page is once they leave.
 */
export function AutoScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let mouseInside = false;
    let touching = false;
    let frame = 0;
    let last = 0;
    let carry = 0; // sub-pixel remainder, since the browser scrolls in whole pixels
    let touchTimer: ReturnType<typeof setTimeout> | undefined;

    const typing = () => {
      const el = document.activeElement;
      return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement;
    };

    const step = (now: number) => {
      const elapsed = last ? now - last : 0;
      last = now;
      if (!mouseInside && !touching && !typing() && !document.hidden) {
        carry += (SPEED * Math.min(elapsed, 100)) / 1000;
        const whole = Math.floor(carry);
        if (whole > 0) {
          carry -= whole;
          window.scrollBy(0, whole);
        }
      }
      frame = requestAnimationFrame(step);
    };

    const onMouseMove = () => {
      mouseInside = true;
    };
    const onMouseLeave = () => {
      mouseInside = false;
    };
    const onTouchStart = () => {
      clearTimeout(touchTimer);
      touching = true;
    };
    const onTouchEnd = () => {
      clearTimeout(touchTimer);
      touchTimer = setTimeout(() => {
        touching = false;
      }, TOUCH_RESUME_DELAY);
    };

    const root = document.documentElement;
    root.addEventListener("mousemove", onMouseMove, { passive: true });
    root.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    const startTimer = setTimeout(() => {
      frame = requestAnimationFrame(step);
    }, START_DELAY);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(touchTimer);
      cancelAnimationFrame(frame);
      root.removeEventListener("mousemove", onMouseMove);
      root.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, []);

  return null;
}
