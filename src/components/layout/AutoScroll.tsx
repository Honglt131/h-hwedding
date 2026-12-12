"use client";

import { useEffect } from "react";

const DESKTOP_SPEED = 160; // px per second
const MOBILE_SPEED = 220; // px per second on touch devices
const START_DELAY = 2000; // lets the preloader finish first
const TOUCH_RESUME_DELAY = 2000;
const EASE_MS = 350; // time constant for speeding up and slowing down
const CHECK_MS = 250; // how often pace zones and waiting elements are looked up

/** Dispatched on window when a guest opens the invitation cover. */
export const INVITATION_OPENED = "invitation:opened";

/**
 * Elements can steer the scroll:
 * - `data-autoscroll-pace="0.6"` slows it to that fraction while the element fills the middle of the screen.
 * - `data-autoscroll-wait` makes it wait while the element is in the upper part of the screen; remove the
 *   attribute once the element is ready (e.g. its photo has loaded and faded in).
 */
const PACE_ATTR = "data-autoscroll-pace";
const WAIT_ATTR = "data-autoscroll-wait";

/**
 * Scrolls the page down by itself. It holds still while the mouse is over the page, a finger is
 * on the screen or a form field has focus, and carries on from wherever the page is once they leave.
 * With `waitForInvitation`, the start delay only begins once the invitation cover has been opened.
 *
 * The browser scrolls in whole pixels, so moving by a fractional amount each frame comes out as an
 * uneven 1-1-2-1-1-2 pattern that reads as jitter. Instead each frame moves by the same whole number
 * of pixels (or one pixel every N frames when slower), worked out from the display's refresh rate.
 */
export function AutoScroll({ waitForInvitation = false }: { waitForInvitation?: boolean }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let mouseInside = false;
    let touching = false;
    let frame = 0;
    let last = 0;
    let carry = 0; // pixels owed but not yet scrolled
    let factor = 0; // current share of full speed, eased toward `target`
    let target = 1;
    let lastCheck = -Infinity;
    let touchTimer: ReturnType<typeof setTimeout> | undefined;

    // Median frame interval over recent frames: stable even when a frame is occasionally dropped.
    const samples: number[] = [];
    let interval = 1000 / 60;

    const NOT_TYPING = new Set(["range", "checkbox", "radio", "button", "submit", "reset"]);
    const typing = () => {
      const el = document.activeElement;
      if (el instanceof HTMLInputElement) return !NOT_TYPING.has(el.type);
      return el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement;
    };

    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    const speed = hasFinePointer ? DESKTOP_SPEED : MOBILE_SPEED;

    /** Share of full speed the page asks for right now: 0 while something on screen is still loading. */
    const pageTarget = () => {
      const h = window.innerHeight;
      for (const el of document.querySelectorAll(`[${WAIT_ATTR}]`)) {
        const r = el.getBoundingClientRect();
        if (r.top < h * 0.7 && r.bottom > 0) return 0;
      }
      for (const el of document.querySelectorAll<HTMLElement>(`[${PACE_ATTR}]`)) {
        const r = el.getBoundingClientRect();
        if (r.top < h / 2 && r.bottom > h / 2) return Number(el.getAttribute(PACE_ATTR)) || 1;
      }
      return 1;
    };

    /** Rounds pixels per frame to a whole step, or to one pixel every N frames, so every step is alike. */
    const evenStep = (px: number) => (px >= 1 ? Math.round(px) : 1 / Math.max(1, Math.round(1 / px)));

    const step = (now: number) => {
      const elapsed = last ? now - last : 0;
      last = now;

      if (elapsed > 4 && elapsed < 50) {
        samples.push(elapsed);
        if (samples.length >= 32) {
          interval = [...samples].sort((a, b) => a - b)[16];
          samples.length = 0;
        }
      }

      if (mouseInside || touching || typing()) {
        factor = 0; // stop at once for the guest, ease back in afterwards
        carry = 0;
      } else {
        if (now - lastCheck > CHECK_MS) {
          target = pageTarget();
          lastCheck = now;
        }
        factor += (target - factor) * (1 - Math.exp(-elapsed / EASE_MS));
        if (Math.abs(target - factor) < 0.02) factor = target;

        const raw = (speed * factor * interval) / 1000;
        // While easing, follow the exact speed; once settled, keep every frame's step the same.
        const px = factor === target && raw > 0 ? evenStep(raw) : raw;
        carry += px;
        const whole = Math.floor(carry + 1e-6);
        if (whole > 0) {
          carry -= whole;
          window.scrollBy({ top: whole, left: 0, behavior: "instant" });
        }
      }
      frame = requestAnimationFrame(step);
    };

    const onMouseMove = (event: MouseEvent) => {
      // Browsers send zero-movement mousemoves when the page scrolls under a resting cursor.
      if (event.movementX === 0 && event.movementY === 0) return;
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
