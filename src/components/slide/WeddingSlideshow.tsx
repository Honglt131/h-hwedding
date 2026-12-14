"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./Slide.module.css";

interface WeddingSlideshowProps {
  photos: string[];
}

const TOTAL_SLIDES = 10;
const SLIDE_DURATION_MS = 7500;

export function WeddingSlideshow({ photos }: WeddingSlideshowProps) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [musicOn, setMusicOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loveIdx, setLoveIdx] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const pick = (i: number) => photos[i % photos.length] || "/assets/images/portfolio/1.jpg";

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % TOTAL_SLIDES);
  }, []);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + TOTAL_SLIDES) % TOTAL_SLIDES);
  }, []);

  // Auto-advance slides
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(next, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [playing, next]);

  // Cross-dissolve photos inside the "LOVE" mask every 2.8s while on Slide 1
  useEffect(() => {
    if (current !== 1) return;
    const timer = setInterval(() => {
      setLoveIdx((prev) => (prev + 1) % 3);
    }, 2800);
    return () => clearInterval(timer);
  }, [current]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [next, prev]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(() => setMusicOn(true)).catch(() => {});
    } else {
      audio.pause();
      setMusicOn(false);
    }
  }

  function toggleFullscreen() {
    const el = stageRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  const leftStrip = photos.filter((_, idx) => idx % 2 === 0).slice(0, 8);
  const rightStrip = photos.filter((_, idx) => idx % 2 === 1).slice(0, 8);
  const lovePhotos = [pick(5), pick(14), pick(19)];

  return (
    <div ref={stageRef} className={styles.stage}>
      <img className={styles.cornerTL} src="/assets/images/story/flower-shape1.svg" alt="" />
      <img className={styles.cornerBR} src="/assets/images/story/flower-shape2.svg" alt="" />

      {/* Slide 0: Opening Cover + Scrolling 2-Column Photo Strip */}
      <section className={`${styles.slide} ${current === 0 ? styles.slideActive : ""}`}>
        <div className={styles.coverLayout}>
          <div className={`${styles.coverLeft} ${styles.revealText}`}>
            <p className={styles.scriptLabel}>The Wedding of</p>
            <h1 className={styles.coverNames}>
              Phạm Hoàng <span>&amp;</span> Lê Hồng
            </h1>
            <p className={styles.coverDate}>20 . 12 . 2026</p>
          </div>

          <div className={styles.coverStripWrap}>
            <div className={`${styles.stripCol} ${styles.stripColUp}`}>
              {[...leftStrip, ...leftStrip].map((src, i) => (
                <div className={styles.stripCard} key={`l-${i}`}>
                  <img src={src} alt="" />
                </div>
              ))}
            </div>
            <div className={`${styles.stripCol} ${styles.stripColDown}`}>
              {[...rightStrip, ...rightStrip].map((src, i) => (
                <div className={styles.stripCard} key={`r-${i}`}>
                  <img src={src} alt="" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Slide 1: "LOVE" Typography Photo-Mask Reveal */}
      <section className={`${styles.slide} ${current === 1 ? styles.slideActive : ""}`}>
        <div className={`${styles.loveLayout} ${styles.revealText}`}>
          <p className={styles.scriptLabel}>Phạm Hoàng &amp; Lê Hồng</p>
          <svg className={styles.loveSvg} viewBox="0 0 1000 320" role="img" aria-label="LOVE">
            <defs>
              <clipPath id="loveTextClip">
                <text
                  x="500"
                  y="265"
                  textAnchor="middle"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontSize="310"
                  fontWeight="700"
                  letterSpacing="28"
                >
                  LOVE
                </text>
              </clipPath>
            </defs>
            <g clipPath="url(#loveTextClip)">
              <image
                href={lovePhotos[loveIdx]}
                x="0"
                y="-120"
                width="1000"
                height="600"
                preserveAspectRatio="xMidYMid slice"
              />
            </g>
          </svg>
          <p className={styles.loveSub}>Welcome To Our Wedding &bull; 20 . 12 . 2026</p>
        </div>
      </section>

      {/* Slide 2: Dual Arch Portraits */}
      <section className={`${styles.slide} ${current === 2 ? styles.slideActive : ""}`}>
        <div className={styles.dualArchLayout}>
          <div className={`${styles.archCard} ${styles.revealText}`}>
            <div className={styles.archFrame}>
              <img className={styles.kenBurns} src={pick(26)} alt="Chú rể Phạm Hoàng" />
            </div>
            <p className={styles.archCaption}>Chú rể Phạm Hoàng</p>
          </div>
          <div className={`${styles.archCard} ${styles.revealText}`}>
            <div className={styles.archFrame}>
              <img className={styles.kenBurns} src={pick(0)} alt="Cô dâu Lê Hồng" />
            </div>
            <p className={styles.archCaption}>Cô dâu Lê Hồng</p>
          </div>
        </div>
      </section>

      {/* Slide 3: Solo Arch Split */}
      <section className={`${styles.slide} ${current === 3 ? styles.slideActive : ""}`}>
        <div className={styles.soloArchLayout}>
          <div className={`${styles.archCard} ${styles.revealText}`}>
            <div className={styles.archFrame}>
              <img className={styles.kenBurns} src={pick(31)} alt="Phạm Hoàng & Lê Hồng" />
            </div>
          </div>
          <div className={`${styles.soloArchRight} ${styles.revealText}`}>
            <p className={styles.soloRole}>Save The Date &bull; 20 . 12 . 2026</p>
            <h2 className={styles.soloName}>Hoàng &amp; Hồng</h2>
            <div className={styles.hairlineHeart}>
              <span aria-hidden="true">&#9825;</span>
            </div>
            <p className={styles.soloQuote}>
              “Hạnh phúc không phải là điểm đến, mà là hành trình hai trái tim cùng nhau đi qua từng ngày bình dị.”
            </p>
          </div>
        </div>
      </section>

      {/* Slide 4: 50/50 Photo Left / Text Right */}
      <section className={`${styles.slide} ${current === 4 ? styles.slideActive : ""}`}>
        <div className={styles.splitLayout}>
          <div className={styles.splitPhoto}>
            <img className={styles.kenBurns} src={pick(6)} alt="" />
          </div>
          <div className={`${styles.splitText} ${styles.revealText}`}>
            <h2 className={styles.splitHeading}>Lời đầu tiên</h2>
            <p className={styles.splitParagraph}>
              Chúng tôi gặp nhau lần đầu trong một buổi tối lãng mạn, qua lời giới thiệu của những người bạn chung. Một
              cuộc trò chuyện ngắn đã mở đầu cho hành trình dài bên nhau.
            </p>
          </div>
        </div>
      </section>

      {/* Slide 5: 50/50 Text Left / Photo Right */}
      <section className={`${styles.slide} ${current === 5 ? styles.slideActive : ""}`}>
        <div className={styles.splitLayout}>
          <div className={`${styles.splitText} ${styles.revealText}`}>
            <h2 className={styles.splitHeading}>Lời cảm ơn</h2>
            <p className={styles.splitParagraph}>
              Cảm ơn ba mẹ hai bên đã luôn yêu thương, dạy dỗ và chắp cánh cho chúng con. Cảm ơn tất cả người thân và
              bạn bè đã có mặt để chứng kiến khoảnh khắc thiêng liêng này.
            </p>
          </div>
          <div className={styles.splitPhoto}>
            <img className={styles.kenBurns} src={pick(7)} alt="" />
          </div>
        </div>
      </section>

      {/* Slide 6: Two-Card Side-by-Side Story Grid */}
      <section className={`${styles.slide} ${current === 6 ? styles.slideActive : ""}`}>
        <div className={`${styles.duoStoryLayout} ${styles.revealText}`}>
          <div className={styles.duoCards}>
            <div className={styles.duoCard}>
              <img className={styles.kenBurns} src={pick(15)} alt="" />
            </div>
            <div className={styles.duoCard}>
              <img className={styles.kenBurns} src={pick(20)} alt="" />
            </div>
          </div>
          <p className={styles.duoCaption}>
            “Sau nhiều năm đồng hành, anh đã ngỏ lời trong một buổi tối hạnh phúc. Không cần nghĩ ngợi lâu, em gật đầu
            với nụ cười rạng rỡ.”
          </p>
        </div>
      </section>

      {/* Slide 7: Magazine Inset Split */}
      <section className={`${styles.slide} ${current === 7 ? styles.slideActive : ""}`}>
        <div className={styles.splitLayout}>
          <div className={`${styles.magazineLeft} ${styles.revealText}`}>
            <h2 className={styles.magazineTitle}>WEDDING</h2>
            <div className={styles.magazineCard}>
              <img src={pick(22)} alt="" />
            </div>
            <p className={styles.magazineFooter}>then, now &amp; forever</p>
          </div>
          <div className={styles.splitPhoto}>
            <img className={styles.kenBurns} src={pick(8)} alt="" />
          </div>
        </div>
      </section>

      {/* Slide 8: Overlapping Polaroid Stack */}
      <section className={`${styles.slide} ${current === 8 ? styles.slideActive : ""}`}>
        <div className={styles.splitLayout}>
          <div className={`${styles.polaroidLeft} ${styles.revealText}`}>
            <div className={styles.polaroidBack}>
              <img src={pick(11)} alt="" />
            </div>
            <div className={styles.polaroidFront}>
              <img src={pick(24)} alt="" />
            </div>
            <span className={styles.verticalScript}>The beginning</span>
          </div>
          <div className={styles.splitPhoto}>
            <img className={styles.kenBurns} src={pick(27)} alt="" />
          </div>
        </div>
      </section>

      {/* Slide 9: Closing Slide */}
      <section className={`${styles.slide} ${current === 9 ? styles.slideActive : ""}`}>
        <div className={`${styles.closingLayout} ${styles.revealText}`}>
          <h2 className={styles.thankYouTitle}>THANK YOU</h2>
          <p className={styles.thankYouMsg}>
            Sự hiện diện và những lời chúc phúc của quý vị là niềm vinh hạnh lớn nhất trong ngày trọng đại của gia đình
            chúng tôi. Chúc mọi người thật nhiều sức khỏe, bình an và hạnh phúc!
          </p>
          <p className={styles.thankYouSign}>Phạm Hoàng &amp; Lê Hồng</p>
        </div>
      </section>

      <audio ref={audioRef} src="/assets/audio/wedding.mp3" loop preload="none" />

      {/* Floating Controls */}
      <div className={styles.controls}>
        <Link href="/" className={styles.ctrlBtn} title="Về thiệp mời" aria-label="Về thiệp mời">
          <i className="ti-home" aria-hidden="true" />
        </Link>
        <button type="button" className={styles.ctrlBtn} onClick={prev} title="Slide trước" aria-label="Slide trước">
          <i className="ti-angle-left" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`${styles.ctrlBtn} ${playing ? styles.ctrlBtnActive : ""}`}
          onClick={() => setPlaying((p) => !p)}
          title={playing ? "Tạm dừng" : "Tự động phát"}
          aria-label={playing ? "Tạm dừng" : "Tự động phát"}
        >
          <i className={playing ? "ti-control-pause" : "ti-control-play"} aria-hidden="true" />
        </button>
        <button type="button" className={styles.ctrlBtn} onClick={next} title="Slide tiếp" aria-label="Slide tiếp">
          <i className="ti-angle-right" aria-hidden="true" />
        </button>
        <span className={styles.counter}>
          {current + 1} / {TOTAL_SLIDES}
        </span>
        <button
          type="button"
          className={`${styles.ctrlBtn} ${musicOn ? styles.ctrlBtnActive : ""}`}
          onClick={toggleMusic}
          title={musicOn ? "Tắt nhạc" : "Bật nhạc"}
          aria-label={musicOn ? "Tắt nhạc" : "Bật nhạc"}
        >
          <i className="ti-music-alt" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={styles.ctrlBtn}
          onClick={toggleFullscreen}
          title={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình (chiếu LED)"}
          aria-label="Toàn màn hình"
        >
          <i className="ti-fullscreen" aria-hidden="true" />
        </button>
      </div>

      <div className={styles.progressTrack}>
        <div className={styles.progressFill} style={{ width: `${((current + 1) / TOTAL_SLIDES) * 100}%` }} />
      </div>
    </div>
  );
}
