/* ==========================================================================
   Minh Hoàng & Ngọc Hân — Wedding Website Interactivity
   ========================================================================== */

(function () {
  "use strict";

  // 1. Navbar scroll state & Mobile menu toggle
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  function handleScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      mobileMenu.setAttribute("aria-hidden", String(!isOpen));
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        mobileMenu.setAttribute("aria-hidden", "true");
      });
    });
  }

  // 2. Countdown Timer (20/12/2026 18:00 GMT+7)
  const weddingDate = new Date("2026-12-20T18:00:00+07:00").getTime();
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMinutes = document.getElementById("cd-minutes");
  const cdSeconds = document.getElementById("cd-seconds");

  function pad(num) {
    return String(Math.max(0, num)).padStart(2, "0");
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = weddingDate - now;

    if (diff <= 0) {
      if (cdDays) cdDays.textContent = "00";
      if (cdHours) cdHours.textContent = "00";
      if (cdMinutes) cdMinutes.textContent = "00";
      if (cdSeconds) cdSeconds.textContent = "00";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = pad(days);
    if (cdHours) cdHours.textContent = pad(hours);
    if (cdMinutes) cdMinutes.textContent = pad(minutes);
    if (cdSeconds) cdSeconds.textContent = pad(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 3. Scroll Reveal Animations
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // 4. Add to Calendar (.ics download)
  const calendarEvents = {
    ceremony: {
      title: "Lễ Thành Hôn - Minh Hoàng & Ngọc Hân",
      start: "20261220T090000",
      end: "20261220T110000",
      location: "128 Đường Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh",
      description: "Lễ Thành Hôn của Minh Hoàng & Ngọc Hân."
    },
    reception: {
      title: "Tiệc Cưới - Minh Hoàng & Ngọc Hân",
      start: "20261220T180000",
      end: "20261220T213000",
      location: "Gem Center (Sảnh Pollux), 08 Nguyễn Bỉnh Khiêm, Quận 1, TP. Hồ Chí Minh",
      description: "Tiệc cưới thân mật chung vui cùng Minh Hoàng & Ngọc Hân."
    }
  };

  function downloadICS(evt) {
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//H-H Wedding//VI",
      "BEGIN:VEVENT",
      `DTSTART;TZID=Asia/Ho_Chi_Minh:${evt.start}`,
      `DTEND;TZID=Asia/Ho_Chi_Minh:${evt.end}`,
      `SUMMARY:${evt.title}`,
      `LOCATION:${evt.location}`,
      `DESCRIPTION:${evt.description}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wedding-minh-hoang-ngoc-han.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  document.querySelectorAll(".add-calendar-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-event");
      if (key && calendarEvents[key]) {
        downloadICS(calendarEvents[key]);
      }
    });
  });

  // 5. Lightbox Gallery
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");

  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => {
      const src = item.getAttribute("data-src");
      const caption = item.getAttribute("data-caption") || "";
      if (!src || !lightboxModal || !lightboxImg) return;
      lightboxImg.src = src;
      lightboxImg.alt = caption;
      if (lightboxCaption) lightboxCaption.textContent = caption;
      lightboxModal.classList.add("open");
      lightboxModal.setAttribute("aria-hidden", "false");
    });
  });

  // 6. Gift Modal & Copy Bank Number
  const giftModal = document.getElementById("giftModal");
  const openGiftModal = document.getElementById("openGiftModal");
  const copyToast = document.getElementById("copyToast");

  if (openGiftModal && giftModal) {
    openGiftModal.addEventListener("click", () => {
      giftModal.classList.add("open");
      giftModal.setAttribute("aria-hidden", "false");
    });
  }

  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => {
      const target = el.getAttribute("data-close");
      const modal = target === "lightbox" ? lightboxModal : giftModal;
      if (modal) {
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      [lightboxModal, giftModal].forEach((m) => {
        if (m && m.classList.contains("open")) {
          m.classList.remove("open");
          m.setAttribute("aria-hidden", "true");
        }
      });
    }
  });

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(text);
        if (copyToast) copyToast.textContent = `Đã sao chép số tài khoản: ${text}`;
      } catch {
        if (copyToast) copyToast.textContent = `Số tài khoản: ${text}`;
      }
    });
  });

  // 7. RSVP Form & Guestbook Wishes (persisted in localStorage)
  const STORAGE_KEY = "hh_wedding_wishes_v1";
  const defaultWishes = [
    {
      name: "Gia Đình Anh Tuấn",
      status: "Sẽ tham dự",
      wish: "Chúc Minh Hoàng và Ngọc Hân trăm năm hạnh phúc, mãi luôn yêu thương và đồng hành cùng nhau!"
    },
    {
      name: "Hội Bạn Đại Học",
      status: "Sẽ tham dự",
      wish: "Cuối cùng ngày này cũng tới! Hẹn gặp hai bạn tại sảnh Pollux tối 20/12 nhé!"
    },
    {
      name: "Chị Thảo Vy",
      status: "Sẽ tham dự",
      wish: "Chúc cô dâu chú rể có một đám cưới thật trọn vẹn và ngập tràn tiếng cười."
    }
  ];

  function loadWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to defaults if storage unavailable
    }
    return defaultWishes;
  }

  function saveWishes(wishes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Ignore storage quota errors
    }
  }

  const wishesList = document.getElementById("wishesList");
  const wishesCount = document.getElementById("wishesCount");

  function renderWishes(wishes) {
    if (!wishesList) return;
    wishesList.innerHTML = "";
    wishes.forEach((item) => {
      const card = document.createElement("div");
      card.className = "wish-item";

      const meta = document.createElement("div");
      meta.className = "wish-meta";

      const author = document.createElement("span");
      author.className = "wish-author";
      author.textContent = item.name;

      const status = document.createElement("span");
      status.className = "wish-status";
      status.textContent = item.status;

      meta.appendChild(author);
      meta.appendChild(status);

      const text = document.createElement("p");
      text.className = "wish-text";
      text.textContent = item.wish;

      card.appendChild(meta);
      card.appendChild(text);
      wishesList.appendChild(card);
    });

    if (wishesCount) {
      wishesCount.textContent = `${wishes.length} lời chúc`;
    }
  }

  let currentWishes = loadWishes();
  renderWishes(currentWishes);

  const rsvpForm = document.getElementById("rsvpForm");
  const formFeedback = document.getElementById("formFeedback");

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("guestName");
      const wishInput = document.getElementById("guestWish");
      const attendanceEl = rsvpForm.querySelector('input[name="attendance"]:checked');

      const name = nameInput ? nameInput.value.trim() : "";
      const wish = wishInput ? wishInput.value.trim() : "";
      const attendance = attendanceEl ? attendanceEl.value : "Sẽ tham dự";

      if (!name) {
        if (formFeedback) {
          formFeedback.textContent = "Vui lòng nhập họ và tên của bạn.";
          formFeedback.className = "form-feedback error";
        }
        if (nameInput) nameInput.focus();
        return;
      }

      const finalWish = wish || (attendance === "Sẽ tham dự"
        ? "Chúc mừng hạnh phúc Minh Hoàng & Ngọc Hân!"
        : "Gửi lời chúc trăm năm hạnh phúc đến hai bạn!");

      currentWishes = [{ name, status: attendance, wish: finalWish }, ...currentWishes];
      saveWishes(currentWishes);
      renderWishes(currentWishes);

      rsvpForm.reset();
      if (formFeedback) {
        formFeedback.textContent = `Cảm ơn ${name}! Thông tin xác nhận và lời chúc của bạn đã được ghi nhận.`;
        formFeedback.className = "form-feedback success";
      }
    });
  }

  // 8. Gentle Ambient Wedding Chime (Web Audio API — zero external audio file needed)
  const musicToggle = document.getElementById("musicToggle");
  const musicLabel = document.getElementById("musicLabel");
  let audioCtx = null;
  let isPlaying = false;
  let melodyTimer = null;

  // Gentle pentatonic progression (C major / A minor warm chords)
  const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 783.99];
  let noteIndex = 0;

  function playSoftNote(freq) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, audioCtx.currentTime + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.6);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 1.7);
  }

  function startMusic() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();

    isPlaying = true;
    musicToggle.classList.add("playing");
    if (musicLabel) musicLabel.textContent = "Nhạc: Bật";

    playSoftNote(notes[noteIndex % notes.length]);
    noteIndex++;
    melodyTimer = setInterval(() => {
      playSoftNote(notes[noteIndex % notes.length]);
      noteIndex++;
    }, 1200);
  }

  function stopMusic() {
    isPlaying = false;
    if (melodyTimer) {
      clearInterval(melodyTimer);
      melodyTimer = null;
    }
    musicToggle.classList.remove("playing");
    if (musicLabel) musicLabel.textContent = "Nhạc: Tắt";
  }

  if (musicToggle) {
    musicToggle.addEventListener("click", () => {
      if (isPlaying) {
        stopMusic();
      } else {
        startMusic();
      }
    });
  }
})();
