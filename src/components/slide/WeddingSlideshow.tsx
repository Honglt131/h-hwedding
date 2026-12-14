"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./Slide.module.css";

interface WeddingSlideshowProps {
  photos: string[];
}

const TOTAL_SLIDES = 35;
const SLIDE_DURATION_MS = 7500;

const EXTRA_PHOTOS = [
  { src: "/assets/images/slide/extra-1.jpg", label: "Khoảnh khắc bên nhau" },
  { src: "/assets/images/slide/extra-2.jpg", label: "Ánh nhìn trao yêu thương" },
  { src: "/assets/images/slide/extra-3.jpg", label: "Nụ cười hạnh phúc" },
  { src: "/assets/images/slide/extra-4.jpg", label: "Cùng nhau bước tiếp" },
  { src: "/assets/images/slide/extra-5.jpg", label: "Dịu dàng trong nắng" },
  { src: "/assets/images/slide/extra-6.jpg", label: "Lưu giữ thanh xuân" },
  { src: "/assets/images/slide/extra-7.jpg", label: "Ngày chung đôi" },
  { src: "/assets/images/slide/extra-8.jpg", label: "Trọn đời bên nhau" },
  { src: "/assets/images/slide/extra-9.jpg", label: "Forever & Always" },
];

function txClass(index: number): string {
  const variants = [
    "",
    styles.txCircle,
    styles.txTiltDrop,
    styles.txZoom,
    styles.txSlideRight,
    styles.txPageFlip,
    styles.txSlideUp,
    styles.txBlur,
  ];
  return variants[index % variants.length];
}

export function WeddingSlideshow({ photos }: WeddingSlideshowProps) {
  const [current, setCurrent] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);
  const [musicOn, setMusicOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  const stageRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pick = (i: number) => photos[i % photos.length] || "/assets/images/portfolio/1.jpg";

  const goTo = useCallback((computeNext: (prev: number) => number) => {
    setCurrent((prev) => {
      const nextIdx = computeNext(prev);
      setLeaving(prev);
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = setTimeout(() => setLeaving(null), 1200);
      return nextIdx;
    });
  }, []);

  const next = useCallback(() => {
    goTo((prev) => (prev + 1) % TOTAL_SLIDES);
  }, [goTo]);

  const prev = useCallback(() => {
    goTo((prev) => (prev - 1 + TOTAL_SLIDES) % TOTAL_SLIDES);
  }, [goTo]);

  const slideCls = (index: number) =>
    `${styles.slide} ${txClass(index)} ${current === index ? styles.slideActive : ""} ${
      leaving === index ? styles.slideLeaving : ""
    }`;

  // Auto-advance slides
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(next, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [playing, next]);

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

  // Auto-hide controls after 2.5s of no mouse movement (ideal for screen recording & LED projection)
  useEffect(() => {
    let idleTimer: ReturnType<typeof setTimeout>;
    const show = () => {
      setControlsVisible(true);
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => setControlsVisible(false), 2500);
    };
    show();
    window.addEventListener("mousemove", show, { passive: true });
    window.addEventListener("touchstart", show, { passive: true });
    return () => {
      clearTimeout(idleTimer);
      window.removeEventListener("mousemove", show);
      window.removeEventListener("touchstart", show);
    };
  }, []);

  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(() => setMusicOn(true)).catch(() => { });
    } else {
      audio.pause();
      setMusicOn(false);
    }
  }

  function toggleFullscreen() {
    const el = stageRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => { });
    } else {
      document.exitFullscreen?.().catch(() => { });
    }
  }

  const leftStrip = photos.filter((_, idx) => idx % 2 === 0).slice(0, 8);
  const rightStrip = photos.filter((_, idx) => idx % 2 === 1).slice(0, 8);

  return (
    <div ref={stageRef} className={styles.stage}>
      <img className={styles.cornerTR} src="/assets/images/slider/shape8.svg" alt="" />
      <img className={styles.cornerBL} src="/assets/images/slider/shape7.svg" alt="" />

      {/* Slide 0: Opening Cover + Scrolling 2-Column Photo Strip */}
      <section className={slideCls(0)}>
        <div className={styles.coverLayout}>
          <div className={`${styles.coverLeft} ${styles.revealText}`}>
            <p className={styles.scriptLabel}>The Wedding of</p>
            <h1 className={styles.coverNames}>
              <span>Phạm Hoàng</span>
              <span className={styles.coverAmp}>&amp;</span>
              <span>Lê Hồng</span>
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

      {/* Slide 1: Green "LOVE" Letters with Couple Cutout in Front */}
      <section className={slideCls(1)}>
        <div className={`${styles.loveLayout} ${styles.revealText}`}>
          <p className={styles.scriptLabel}>Phạm Hoàng &amp; Lê Hồng</p>
          <div className={styles.loveStage}>
            <svg className={styles.loveSvg} viewBox="0 0 1000 340" role="img" aria-label="LOVE">
              <text
                x="500"
                y="282"
                textAnchor="middle"
                fontFamily="Georgia, Times New Roman, serif"
                fontSize="325"
                fontWeight="900"
                letterSpacing="18"
                fill="#5b6648"
              >
                LOVE
              </text>
              <ellipse cx="385" cy="172" rx="88" ry="110" fill="#5b6648" />
            </svg>
            <div className={styles.loveCouple}>
              <img src="/assets/images/slide/love-couple.jpg" alt="Phạm Hoàng & Lê Hồng" />
            </div>
          </div>
          <p className={styles.lovePoem}>
            Đám cưới là một ngày, hôn nhân là một đời.
            <br />
            Bạn có sẵn sàng mang lấy cuộc đời nhau?
            <span className={styles.lovePoemStrong}>Đến suốt đời bạn...</span>
          </p>
        </div>
      </section>

      {/* Slide 2: Groom Solo Arch */}
      <section className={slideCls(2)}>
        <div className={styles.soloArchLayout}>
          <div className={`${styles.archCard} ${styles.revealText}`}>
            <div className={styles.archFrame}>
              <img className={styles.kenBurns} src={pick(26)} alt="Chú rể Phạm Hoàng" />
            </div>
          </div>
          <div className={`${styles.soloArchRight} ${styles.revealText}`}>
            <p className={styles.soloRole}>Con là chú rể</p>
            <h2 className={styles.soloName}>Phạm Hoàng</h2>
            <div className={styles.hairlineHeart}>
              <span aria-hidden="true">&#9829; &#9829;</span>
            </div>
          </div>
        </div>
      </section>

      {/* Slide 3: Bride Solo Arch (Text Left, Photo Right) */}
      <section className={slideCls(3)}>
        <div className={styles.soloArchLayout}>
          <div className={`${styles.soloArchRight} ${styles.revealText}`}>
            <p className={styles.soloRole}>Con là cô dâu</p>
            <h2 className={styles.soloName}>Lê Hồng</h2>
            <div className={styles.hairlineHeart}>
              <span aria-hidden="true">&#9829; &#9829;</span>
            </div>
          </div>
          <div className={`${styles.archCard} ${styles.revealText}`}>
            <div className={styles.archFrame}>
              <img className={styles.kenBurns} src={pick(0)} alt="Cô dâu Lê Hồng" />
            </div>
          </div>
        </div>
      </section>

      {/* Slide 4: 50/50 Photo Left / Text Right */}
      <section className={slideCls(4)}>
        <div className={styles.splitLayout}>
          <div className={styles.splitPhoto}>
            <img
              className={styles.kenBurns}
              src="/assets/images/slide/loi-dau-tien.jpg"
              alt="Phạm Hoàng & Lê Hồng"
              style={{ objectPosition: "center 68%" }}
            />
          </div>
          <div className={`${styles.splitText} ${styles.revealText}`}>
            <h2 className={styles.splitHeading}>Lời đầu tiên</h2>
            <p className={styles.splitParagraph}>
              Chúng con xin gửi lời chào trân trọng nhất đến tất cả mọi người.
            </p>
            <p className={styles.splitParagraph} style={{ marginTop: "18px" }}>
              Hôm nay là ngày trọng đại nhất trong cuộc đời chúng con. Được sự cho phép của hai gia đình, chúng con xin
              hân hoan chào đón quý vị đến chung vui trong buổi lễ ấm áp này.
            </p>
          </div>
        </div>
      </section>

      {/* Slide 5: 50/50 Text Left / Photo Right */}
      <section className={slideCls(5)}>
        <div className={styles.splitLayout}>
          <div className={`${styles.splitText} ${styles.revealText}`}>
            <h2 className={styles.splitHeading}>Lời cảm ơn</h2>
            <p className={styles.splitParagraph}>
              Cảm ơn ba mẹ hai bên đã luôn yêu thương, dạy dỗ và chắp cánh cho chúng con. Cảm ơn tất cả người thân và
              bạn bè đã có mặt để chứng kiến khoảnh khắc thiêng liêng này.
            </p>
          </div>
          <div className={styles.splitPhoto}>
            <img
              className={styles.kenBurns}
              src="/assets/images/slide/loi-cam-on-0329.jpg"
              alt="Phạm Hoàng & Lê Hồng"
              style={{ objectPosition: "35% center" }}
            />
          </div>
        </div>
      </section>

      {/* Slide 6: 4-Card Story Grid */}
      <section className={slideCls(6)}>
        <div className={`${styles.duoStoryLayout} ${styles.revealText}`}>
          <div className={styles.duoCards}>
            <div className={styles.duoCard}>
              <img className={styles.kenBurns} src="/assets/images/slide/duo-left-0468.jpg" alt="Phạm Hoàng & Lê Hồng" />
            </div>
            <div className={styles.duoCard}>
              <img className={styles.kenBurns} src="/assets/images/slide/duo-right-0656.jpg" alt="Phạm Hoàng & Lê Hồng" />
            </div>
            <div className={styles.duoCard}>
              <img className={styles.kenBurns} src="/assets/images/slide/duo-0598.jpg" alt="Phạm Hoàng & Lê Hồng" />
            </div>
            <div className={styles.duoCard}>
              <img className={styles.kenBurns} src="/assets/images/slide/duo-0473.jpg" alt="Phạm Hoàng & Lê Hồng" />
            </div>
          </div>
          <p className={styles.duoCaption}>
            Chúng con gặp nhau từ một cơ duyên rất tình cờ, từ những câu chuyện nhỏ, những lần hẹn hò giản dị. Qua bao
            vui buồn, thử thách, chúng con nhận ra người kia chính là mảnh ghép còn thiếu. Và hôm nay, hành trình ấy
            đưa chúng con đến bến bờ hạnh phúc này.
          </p>
        </div>
      </section>

      {/* Slide 7: Dual Slide-In (Outdoor) */}
      <section className={slideCls(7)}>
        <div className={styles.dualSlideLayout}>
          <img className={styles.dualSlideBg} src={pick(10)} alt="" />
          <div className={`${styles.dualSlideCard} ${styles.slideInLeft}`}>
            <img src={pick(12)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
          <div className={`${styles.dualSlideCard} ${styles.slideInRight}`}>
            <img src={pick(29)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
        </div>
      </section>

      {/* Slide 8: 2-Photo Tilted Frame Left + Full-Height Right (No Text) */}
      <section className={slideCls(8)}>
        <div className={styles.twoPhotoTilted}>
          <div className={`${styles.tiltedFrameWrap} ${styles.staggerFirst}`}>
            <div className={styles.tiltedFrame}>
              <img className={styles.kenBurns} src={pick(5)} alt="Phạm Hoàng & Lê Hồng" />
            </div>
          </div>
          <div className={`${styles.fullHeightRight} ${styles.staggerSecond}`}>
            <img className={styles.kenBurns} src={pick(13)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
        </div>
      </section>

      {/* Slide 9: Just Married Staggered Duo */}
      <section className={slideCls(9)}>
        <div className={styles.justMarriedLayout}>
          <div className={`${styles.justMarriedText} ${styles.revealText}`}>
            <span className={styles.justScript}>Just</span>
            <span className={styles.marriedSerif}>MARRIED</span>
          </div>
          <div className={`${styles.staggerLow} ${styles.staggerCard} ${styles.revealText}`}>
            <img src={pick(26)} alt="Chú rể Phạm Hoàng" />
          </div>
          <div className={`${styles.staggerHigh} ${styles.staggerCard} ${styles.revealText}`}>
            <img src={pick(0)} alt="Cô dâu Lê Hồng" />
          </div>
        </div>
      </section>

      {/* Slide 10: Magazine Inset Split (WEDDING / then, now & forever) */}
      <section className={slideCls(10)}>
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

      {/* Slide 11: Mr. and Mrs Collage */}
      <section className={slideCls(11)}>
        <div className={styles.splitLayout}>
          <div className={styles.splitPhoto}>
            <img className={styles.kenBurns} src={pick(1)} alt="" />
          </div>
          <div className={`${styles.mrMrsRight} ${styles.revealText}`}>
            <div className={styles.mrMrsStack}>
              <img src={pick(15)} alt="" />
              <img src={pick(17)} alt="" />
            </div>
            <div className={styles.mrMrsColRight}>
              <p className={styles.mrMrsTitle}>Mr. and Mrs</p>
              <img src={pick(28)} alt="" />
            </div>
          </div>
        </div>
      </section>

      {/* Slide 12: 2-Photo Asymmetric Split with Thin White Divider (No Text, Right First) */}
      <section className={slideCls(12)}>
        <div className={styles.twoPhotoSplit}>
          <div className={`${styles.splitPanel} ${styles.staggerSecond}`}>
            <img className={styles.kenBurns} src={pick(2)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
          <div className={`${styles.splitPanel} ${styles.staggerFirst}`}>
            <img className={styles.kenBurns} src={pick(30)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
        </div>
      </section>

      {/* Slide 13: Dual Slide-In (Studio) */}
      <section className={slideCls(13)}>
        <div className={styles.dualSlideLayout}>
          <img className={styles.dualSlideBg} src={pick(18)} alt="" />
          <div className={`${styles.dualSlideCard} ${styles.slideInLeft}`}>
            <img src={pick(16)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
          <div className={`${styles.dualSlideCard} ${styles.slideInRight}`}>
            <img src={pick(20)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
        </div>
      </section>

      {/* Slide 14: Save Our Date! */}
      <section className={slideCls(14)}>
        <div className={styles.splitLayout}>
          <div className={styles.splitPhoto}>
            <img className={styles.kenBurns} src={pick(3)} alt="" />
          </div>
          <div className={`${styles.saveDateRight} ${styles.revealText}`}>
            <p className={styles.saveDateTitle}>Save Our Date!</p>
            <div className={styles.saveDateFrame}>
              <img src={pick(2)} alt="" />
            </div>
          </div>
        </div>
      </section>

      {/* Slide 15: Date-Triptych (20 | 12 | 26) */}
      <section className={slideCls(15)}>
        <div className={styles.dateTriptychLayout}>
          <div className={styles.dateTriptychPhotos}>
            <div className={styles.datePanel}>
              <img className={styles.kenBurns} src={pick(17)} alt="Phạm Hoàng & Lê Hồng" />
              <span className={styles.datePanelNum}>20</span>
            </div>
            <div className={styles.datePanel}>
              <img className={styles.kenBurns} src={pick(19)} alt="Phạm Hoàng & Lê Hồng" />
              <span className={styles.datePanelNum}>12</span>
            </div>
            <div className={styles.datePanel}>
              <img className={styles.kenBurns} src={pick(21)} alt="Phạm Hoàng & Lê Hồng" />
              <span className={styles.datePanelNum}>26</span>
            </div>
          </div>
          <div className={`${styles.dateTriptychFooter} ${styles.revealText}`}>
            <h1 className={styles.dateTriptychNames}>Phạm Hoàng &amp; Lê Hồng</h1>
            <p className={styles.dateTriptychSub}>&#9825; wedding day &#9825;</p>
          </div>
        </div>
      </section>

      {/* Slide 16: It's become forever / Véritable */}
      <section className={slideCls(16)}>
        <div className={styles.splitLayout}>
          <div className={`${styles.veritableLeft} ${styles.revealText}`}>
            <img className={styles.veritableBg} src={pick(19)} alt="" />
            <img className={styles.veritableTopLeft} src={pick(9)} alt="" />
            <p className={styles.veritableScriptMid}>It&apos;s become forever</p>
            <div className={styles.veritableBottomRight}>
              <img src={pick(23)} alt="" />
              <span className={styles.veritableScriptBottom}>Véritable</span>
            </div>
          </div>
          <div className={styles.splitPhoto}>
            <img className={styles.kenBurns} src={pick(25)} alt="" />
          </div>
        </div>
      </section>

      {/* Slide 17: 2-Photo Straight Thick Frame Left + Full-Height Right (No Text) */}
      <section className={slideCls(17)}>
        <div className={styles.twoPhotoStraight}>
          <div className={`${styles.straightFrameWrap} ${styles.staggerFirst}`}>
            <div className={styles.straightFrame}>
              <img className={styles.kenBurns} src={pick(6)} alt="Phạm Hoàng & Lê Hồng" />
            </div>
          </div>
          <div className={`${styles.fullHeightRight} ${styles.staggerSecond}`}>
            <img className={styles.kenBurns} src={pick(28)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
        </div>
      </section>

      {/* Slide 18: Overlapping Polaroid Stack (The beginning) */}
      <section className={slideCls(18)}>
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

      {/* Slide 19: 3-Panel Triptych #1 */}
      <section className={slideCls(19)}>
        <div className={styles.triptychLayout}>
          <div className={`${styles.triptychCard} ${styles.triptychDown}`}>
            <img src={pick(14)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
          <div className={`${styles.triptychCard} ${styles.triptychUp}`}>
            <img src={pick(21)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
          <div className={`${styles.triptychCard} ${styles.triptychDown}`}>
            <img src={pick(31)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
        </div>
      </section>

      {/* Slide 20: 1-Photo Spotlight (0375) */}
      <section className={slideCls(20)}>
        <div className={styles.singleSpotlight}>
          <img className={styles.dualSlideBg} src={pick(8)} alt="" />
          <div className={`${styles.singleSpotlightCard} ${styles.staggerFirst}`}>
            <img className={styles.kenBurns} src={pick(8)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
        </div>
      </section>

      {/* Slide 21: 2-Photo Dual Slide-In (0598 & 0605) */}
      <section className={slideCls(21)}>
        <div className={styles.dualSlideLayout}>
          <img className={styles.dualSlideBg} src={pick(15)} alt="" />
          <div className={`${styles.dualSlideCard} ${styles.slideInLeft}`}>
            <img src={pick(15)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
          <div className={`${styles.dualSlideCard} ${styles.slideInRight}`}>
            <img src={pick(16)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
        </div>
      </section>

      {/* Slide 22: 2-Photo Dual Slide-In (0631 & 0847) */}
      <section className={slideCls(22)}>
        <div className={styles.dualSlideLayout}>
          <img className={styles.dualSlideBg} src={pick(18)} alt="" />
          <div className={`${styles.dualSlideCard} ${styles.slideInLeft}`}>
            <img src={pick(18)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
          <div className={`${styles.dualSlideCard} ${styles.slideInRight}`}>
            <img src={pick(25)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
        </div>
      </section>

      {/* Slide 23: 3-Panel Triptych #2 */}
      <section className={slideCls(23)}>
        <div className={styles.triptychLayout}>
          <div className={`${styles.triptychCard} ${styles.triptychDown}`}>
            <img src={pick(10)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
          <div className={`${styles.triptychCard} ${styles.triptychUp}`}>
            <img src={pick(17)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
          <div className={`${styles.triptychCard} ${styles.triptychDown}`}>
            <img src={pick(11)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
        </div>
      </section>

      {/* Slide 24: 2-Photo Asymmetric Split */}
      <section className={slideCls(24)}>
        <div className={styles.twoPhotoSplit}>
          <div className={`${styles.splitPanel} ${styles.staggerSecond}`}>
            <img className={styles.kenBurns} src={pick(3)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
          <div className={`${styles.splitPanel} ${styles.staggerFirst}`}>
            <img className={styles.kenBurns} src={pick(24)} alt="Phạm Hoàng & Lê Hồng" />
          </div>
        </div>
      </section>

      {/* Slides 25–33: Individual 1-Photo Spotlight Slides for New Photos (extra-1 .. extra-9) */}
      {EXTRA_PHOTOS.map((item, idx) => {
        const slideIdx = 25 + idx;
        return (
          <section
            key={item.src}
            className={slideCls(slideIdx)}
          >
            <div className={styles.singleSpotlight}>
              <img className={styles.dualSlideBg} src={item.src} alt="" />
              <div className={`${styles.singleSpotlightCard} ${styles.staggerFirst}`}>
                <img className={styles.kenBurns} src={item.src} alt={item.label} />
              </div>
            </div>
          </section>
        );
      })}

      {/* Slide 34: Closing Slide */}
      <section className={slideCls(34)}>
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
      <div className={`${styles.controls} ${!controlsVisible ? styles.controlsHidden : ""}`}>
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
