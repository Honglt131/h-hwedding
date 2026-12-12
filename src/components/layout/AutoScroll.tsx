"use client";

import { useEffect } from "react";

const DESKTOP_SPEED = 160; // px per second
const MOBILE_SPEED = 220; // px per second on touch devices
const START_DELAY = 2000; // lets the preloader finish first
const TOUCH_RESUME_DELAY = 2000;

/** Dispatched on window when a guest opens the invitation cover. */
export const INVITATION_OPENED = "invitation:opened";

/**
 * Scrolls the page down by itself. It holds still while the mouse is over the page, a finger is
 * on the screen or a form field has focus, and carries on from wherever the page is once they leave.
 * With `waitForInvitation`, the start delay only begins once the invitation cover has been opened.
 */
export function AutoScroll({ waitForInvitation = false }: { waitForInvitation?: boolean }) {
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

    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    const speed = hasFinePointer ? DESKTOP_SPEED : MOBILE_SPEED;

    const step = (now: number) => {
      const elapsed = last ? now - last : 0;
      last = now;
      if (!mouseInside && !touching && !typing() && !document.hidden) {
        carry += (speed * Math.min(elapsed, 100)) / 1000;
        const whole = Math.floor(carry);
        if (whole > 0) {
          carry -= whole;
          window.scrollBy({ top: whole, left: 0, behavior: "instant" });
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
    if (hasFinePointer) {
      root.addEventListener("mousemove", onMouseMove, { passive: true });
      root.addEventListener("mouseleave", onMouseLeave);
    }
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    let startTimer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      startTimer = setTimeout(() => {
        frame = requestAnimationFrame(step);
      }, START_DELAY);
    };
    if (waitForInvitation) window.addEventListener(INVITATION_OPENED, start, { once: true });
    else start();

    return () => {
      window.removeEventListener(INVITATION_OPENED, start);
      clearTimeout(startTimer);
      clearTimeout(touchTimer);
      cancelAnimationFrame(frame);
      if (hasFinePointer) {
        root.removeEventListener("mousemove", onMouseMove);
        root.removeEventListener("mouseleave", onMouseLeave);
      }
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [waitForInvitation]);

  return null;
}
