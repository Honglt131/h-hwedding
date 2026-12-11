"use client";

import { useEffect, useState } from "react";
import styles from "./Gift.module.css";

/** Copies `text` to the clipboard and says so for two seconds. */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard blocked (e.g. not a secure context): the number is still on screen to copy by hand.
    }
  }

  return (
    <button type="button" className={styles.copy} onClick={copy}>
      <i className="ti-files" aria-hidden="true" />
      <span aria-live="polite">{copied ? "Đã sao chép" : label}</span>
    </button>
  );
}
