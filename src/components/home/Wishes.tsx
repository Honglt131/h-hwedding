"use client";

import { type FormEvent, useEffect, useState } from "react";
import type { Wish } from "@/app/api/wishes/route";
import styles from "./Wishes.module.css";

/** Left: a form to send a wish. Right: every wish sent so far, newest first. */
export function Wishes() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/wishes")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Wish[]) => setWishes(data))
      .catch(() => {});
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !message.trim()) {
      setError("Vui lòng nhập tên và lời chúc của bạn.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message }),
      });
      // A crashed server can answer with an empty or HTML body, so don't assume JSON.
      const data = (await res.json().catch(() => null)) as (Wish & { error?: string }) | null;
      if (!res.ok || !data) throw new Error(data?.error ?? "");
      setWishes((current) => [data, ...current]);
      setMessage("");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Không gửi được lời chúc. Vui lòng thử lại.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="row justify-content-center">
      <div className={`col col-xl-4 col-lg-6 col-md-6 col-12 ${styles.column}`}>
        <div className={`wpo-contact-section-wrapper ${styles.card}`}>
          <div className="wpo-section-title">
            <h2>Gửi Lời Chúc</h2>
          </div>
          <div className="wpo-contact-form-area">
            <form onSubmit={onSubmit} noValidate>
              <div>
                <input
                  type="text"
                  className="form-control"
                  name="name"
                  placeholder="Tên của bạn"
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <textarea
                  className="form-control"
                  name="message"
                  placeholder="Lời chúc của bạn"
                  maxLength={500}
                  style={{ height: 150, paddingTop: 12, resize: "none" }}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <div className="submit-area">
                <button type="submit" className="theme-btn" disabled={sending}>
                  {sending ? "Đang gửi…" : "Gửi Lời Chúc"}
                </button>
              </div>
              {error && (
                <p className={styles.status} role="alert">
                  {error}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
      <div className={`col col-xl-4 col-lg-6 col-md-6 col-12 ${styles.column}`}>
        <div className={`wpo-contact-section-wrapper ${styles.card}`}>
          <div className="wpo-section-title">
            <h2>Lời Chúc</h2>
          </div>
          {wishes.length === 0 ? (
            <p className={styles.empty}>Chưa có lời chúc nào. Hãy là người đầu tiên gửi lời chúc.</p>
          ) : (
            <ul className={styles.list}>
              {wishes.map((wish) => (
                <li key={wish.id} className={styles.item}>
                  <p className={styles.name}>{wish.name}</p>
                  <p className={styles.message}>{wish.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
