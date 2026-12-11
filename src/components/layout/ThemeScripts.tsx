"use client";

import { useEffect } from "react";

// The theme's scripts, in the theme's order.
const SCRIPTS = [
  "jquery.min.js",
  "bootstrap.bundle.min.js",
  "modernizr.custom.js",
  "jquery.pointparallax.min.js",
  "jquery-plugin-collection.js",
  "moving-animation.js",
  "tilt.jquery.min.js",
  "script.js",
];

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`failed to load ${src}`));
    document.body.appendChild(s);
  });
}

/**
 * Theme scripts register on DOMContentLoaded / load, which may have fired by the time React has
 * hydrated the page. While they load, such listeners run straight away instead.
 */
function runLateReadyListeners() {
  const patch = (target: Document | Window) => {
    const original = target.addEventListener;
    target.addEventListener = function (
      this: EventTarget,
      type: string,
      listener: EventListenerOrEventListenerObject | null,
      options?: boolean | AddEventListenerOptions,
    ) {
      if (listener) original.call(this, type, listener, options);
      const fired = type === "load" ? document.readyState === "complete" : document.readyState !== "loading";
      if ((type === "DOMContentLoaded" || type === "load") && listener && fired) {
        const fn: EventListener = typeof listener === "function" ? listener : (e) => listener.handleEvent(e);
        // after the registering script has finished, so every handler it adds is in place
        setTimeout(() => fn.call(this, new Event(type)), 0);
      }
    } as typeof original;
    return () => {
      target.addEventListener = original;
    };
  };
  const restore = [patch(document), patch(window)];
  return () => restore.forEach((r) => r());
}

let running: Promise<void> | null = null;

/** Runs the theme's jQuery scripts once per document, after hydration, so they work on the final DOM. */
export function ThemeScripts() {
  useEffect(() => {
    // React's dev double-mount keeps the same DOM, so the scripts must only ever run once.
    running ??= (async () => {
      const restore = runLateReadyListeners();
      try {
        for (const src of SCRIPTS) await loadScript(`/assets/js/${src}`);
        await new Promise((r) => setTimeout(r, 0));
      } finally {
        restore();
      }
    })();
  }, []);
  return null;
}
