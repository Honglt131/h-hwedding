"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { INVITATION_OPENED } from "@/components/layout/AutoScroll";
import styles from "./Invitation.module.css";
import { COUPLE, MUSIC_SRC } from "./wedding";

const LEAVE_MS = 900; // matches the cover's fade-out in Invitation.module.css
const VOLUME_KEY = "wedding-music-volume";

/** iPhone and iPad keep `volume` at 1 (only the hardware buttons change it), so the slider would do nothing there. */
function volumeIsSettable(): boolean {
  const probe = new Audio();
  probe.volume = 0.5;
  return Math.abs(probe.volume - 0.5) < 0.01;
}

/** The volume this guest picked last time, 0-100. */
function savedVolume(): number {
  try {
    const saved = localStorage.getItem(VOLUME_KEY);
    const value = Number(saved);
    if (saved !== null && value >= 0 && value <= 100) return value;
  } catch {
    // storage blocked, e.g. a private window
  }
  return 100;
}

/** Jump, not glide: Bootstrap turns on smooth scrolling, which would show the page sliding up. */
function scrollToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

/**
 * A full-screen "open the invitation" cover. Opening it is the guest's first tap, which is what
 * lets the browser start the background music; after that a button toggles the music.
 */
export function Invitation() {
  const [cover, setCover] = useState<"shown" | "leaving" | "gone">("shown");
  const [hasMusic, setHasMusic] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(100);
  const [canSetVolume, setCanSetVolume] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const wantsMusic = useRef(false); // the guest's choice, so a hidden tab can resume it

  // A reload would put the guest back mid-page behind the cover: the invitation always opens at the top.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    scrollToTop();
  }, []);

  // Hold the page still behind the cover, and hand the guest the "open" button.
  useEffect(() => {
    if (cover !== "shown") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    openRef.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = previous;
    };
  }, [cover]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  useEffect(() => {
    if (cover !== "leaving") return;
    const timer = setTimeout(() => setCover("gone"), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [cover]);

  // Pause while the tab is in the background; carry on when the guest comes back.
  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) audio.pause();
      else if (wantsMusic.current) audio.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  function play() {
    const audio = audioRef.current;
    if (!audio) return;
    wantsMusic.current = true;
    audio.play().catch((error: unknown) => {
      // NotAllowedError: the browser wants another tap, so keep the button. Anything else: no usable file.
      if (!(error instanceof DOMException && error.name === "NotAllowedError")) setHasMusic(false);
      wantsMusic.current = false;
    });
  }

  function openInvitation() {
    scrollToTop();
    setCanSetVolume(volumeIsSettable());
    const startVolume = savedVolume();
    setVolume(startVolume);
    if (audioRef.current) audioRef.current.volume = startVolume / 100;
    play();
    setCover("leaving");
    window.dispatchEvent(new Event(INVITATION_OPENED));
  }

  function changeVolume(value: number) {
    setVolume(value);
    try {
      localStorage.setItem(VOLUME_KEY, String(value));
    } catch {
      // storage blocked: the choice just isn't remembered
    }
  }

  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      play();
    } else {
      wantsMusic.current = false;
      audio.pause();
    }
  }

  return (
    <>
      {cover !== "gone" && (
        <div
          className={styles.cover}
          data-state={cover}
          role="dialog"
          aria-modal="true"
          aria-labelledby="invitation-names"
        >
          <img className={styles.decorTop} src="/assets/images/slider/shape8.svg" alt="" />
          <img className={styles.decorBottom} src="/assets/images/slider/shape7.svg" alt="" />
          <div className={styles.card}>
            <div className={styles.photo}>
              <img src="/assets/images/invitation/cover.jpg" width={350} height={500} alt="" />
            </div>
            <p className={styles.kicker}>Thiệp Mời Cưới</p>
            <h2 id="invitation-names" className={styles.names}>
              {COUPLE.groom} <span>&amp;</span> {COUPLE.bride}
            </h2>
            <p className={styles.message}>Trân trọng kính mời bạn đến chung vui cùng gia đình chúng tôi</p>
            <button ref={openRef} type="button" className={styles.open} onClick={openInvitation}>
              <i className="ti-email" aria-hidden="true" /> Mở thiệp
            </button>
          </div>
        </div>
      )}

      <audio
        ref={audioRef}
        src={MUSIC_SRC}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setHasMusic(false)}
      />
      {cover !== "shown" && hasMusic && (
        <div className={styles.musicDock}>
          <button
            type="button"
            className={styles.music}
            data-playing={playing}
            data-muted={volume === 0}
            aria-pressed={playing}
            aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}
            title={playing ? "Tắt nhạc" : "Bật nhạc"}
            onClick={toggleMusic}
          >
            <i className="ti-music-alt" aria-hidden="true" />
          </button>
          {/* Slides out on hover (or keyboard focus) on devices that let a page set the volume. */}
          {canSetVolume && (
            <div className={styles.volume}>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={volume}
                aria-label="Âm lượng nhạc"
                aria-valuetext={`${volume}%`}
                style={{ "--fill": `${volume}%` } as CSSProperties}
                onChange={(e) => changeVolume(Number(e.target.value))}
              />
              <span className={styles.volumeValue} aria-hidden="true">
                {volume}
              </span>
            </div>
          )}
        </div>
      )}
    </>
  );
}
