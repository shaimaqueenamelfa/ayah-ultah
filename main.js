// STATE
let isUnlocked = false;

// SECTIONS & NAVIGATION
const allSections = document.querySelectorAll(".page-section");
let currentSection = 0;
let autoScrollTimer = null;
const AUTO_SCROLL_DELAY = 6000;

// BUILD NAV DOTS
const dotsContainer = document.getElementById("navDots");
if (dotsContainer) {
  dotsContainer.innerHTML = "";
  allSections.forEach((sec, i) => {
    const dot = document.createElement("button");
    dot.className = "nav-dot" + (i === 0 ? " active" : "");
    dot.innerHTML = `<span class="nav-label">${sec.dataset.section}</span>`;
    dot.onclick = () => goToSection(i);
    dotsContainer.appendChild(dot);
  });
}

function goToSection(index) {
  if (!isUnlocked) return; // tidak boleh navigasi apapun sebelum lilin ditiup
  if (index < 0 || index >= allSections.length) return;
  if (allSections[index].classList.contains("locked")) return;
  currentSection = index;
  allSections[index].scrollIntoView({ behavior: "smooth" });
  updateActiveDot();
  updateProgress();
  resetAutoScroll();
}

function updateActiveDot() {
  document.querySelectorAll(".nav-dot").forEach((d, i) => {
    d.classList.toggle("active", i === currentSection);
  });
}

function updateProgress() {
  const progressBar = document.getElementById("progressBar");
  if (progressBar && allSections.length > 1) {
    const pct = (currentSection / (allSections.length - 1)) * 100;
    progressBar.style.width = pct + "%";
  }
}

// SCROLL OBSERVER - mendeteksi section mana yang sedang dilihat
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        const idx = [...allSections].indexOf(e.target);
        if (idx !== -1) {
          currentSection = idx;
          updateActiveDot();
          updateProgress();
        }
      }
    });
  },
  { threshold: 0.4 },
);
allSections.forEach((s) => sectionObserver.observe(s));

// AUTO SCROLL (baru jalan setelah unlock)
function startAutoScroll() {
  autoScrollTimer = setInterval(() => {
    if (!isUnlocked) return;
    if (currentSection < allSections.length - 1) {
      goToSection(currentSection + 1);
    } else {
      clearInterval(autoScrollTimer);
    }
  }, AUTO_SCROLL_DELAY);
}

function resetAutoScroll() {
  clearInterval(autoScrollTimer);
  startAutoScroll();
}

// ================================
// SCROLL LOCK (seperti web undangan: tidak bisa scroll sampai ada aksi)
// ================================
function preventScrollKeys(e) {
  const blockedKeys = [
    "ArrowUp",
    "ArrowDown",
    "PageUp",
    "PageDown",
    "Home",
    "End",
    " ",
  ];
  if (!isUnlocked && blockedKeys.includes(e.key)) {
    e.preventDefault();
  }
}

function preventScrollWheelTouch(e) {
  if (!isUnlocked) {
    e.preventDefault();
  }
}

function lockScroll() {
  document.body.classList.add("scroll-locked");
  document.documentElement.classList.add("scroll-locked");
  window.addEventListener("wheel", preventScrollWheelTouch, {
    passive: false,
  });
  window.addEventListener("touchmove", preventScrollWheelTouch, {
    passive: false,
  });
  window.addEventListener("keydown", preventScrollKeys, { passive: false });
}

function unlockScroll() {
  isUnlocked = true;
  document.body.classList.remove("scroll-locked");
  document.documentElement.classList.remove("scroll-locked");
  window.removeEventListener("wheel", preventScrollWheelTouch);
  window.removeEventListener("touchmove", preventScrollWheelTouch);
  window.removeEventListener("keydown", preventScrollKeys);
}

// Kunci scroll sejak awal (sebelum loader pun selesai)
lockScroll();

// LOADER — tampil 4 detik
function hideLoader() {
  const loader = document.getElementById("loader");
  if (!loader || loader.classList.contains("hide")) return;
  loader.classList.add("hide");
  triggerConfetti(80);
  // scroll & musik masih terkunci di sini, baru terbuka saat blowCandles()
}

const hardCapTimer = setTimeout(hideLoader, 4000);
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    clearTimeout(hardCapTimer);
    hideLoader();
  }, 4000);
});

// STOP AUTO-SCROLL JIKA USER BERINTERAKSI MANUAL (hanya berlaku setelah unlock)
document.addEventListener(
  "wheel",
  () => {
    if (isUnlocked) clearInterval(autoScrollTimer);
  },
  { passive: true },
);
document.addEventListener(
  "touchstart",
  () => {
    if (isUnlocked) clearInterval(autoScrollTimer);
  },
  { passive: true },
);

// ================================
// FUNGSI UTAMA: TIUP LILIN
// -> Buka kunci scroll, buka section Message & Celebrate,
//    putar musik, lalu pindah ke section Message
// ================================
function blowCandles() {
  const box = document.getElementById("cakeBox");
  const btnTiup = document.getElementById("btnTiup");

  if (!box) return;

  // 1. Matikan Lilin, Sembunyikan Tombol, & Beri Ledakan Confetti
  box.classList.add("blown");
  if (btnTiup) btnTiup.style.display = "none";
  triggerConfetti(150);

  setTimeout(() => {
    const cakeEl = box.querySelector(".cake-emoji");
    if (cakeEl)
      cakeEl.style.filter = "drop-shadow(0 0 40px rgba(251,191,36,0.6))";
  }, 500);

  // 2. Beri jeda 2 detik, lalu buka semua kunci + putar musik + pindah section
  setTimeout(() => {
    // buka kunci section yang masih locked
    document.querySelectorAll(".page-section.locked").forEach((sec) => {
      sec.classList.remove("locked");
    });

    // lepas kunci scroll & tampilkan nav dots / music toggle / progress bar
    unlockScroll();
    document.body.classList.remove("pre-blow");

    // putar musik (dipicu dari rangkaian klik user, jadi aman dari autoplay block)
    playMusic();

    // mulai auto-scroll & pindah ke section Message
    startAutoScroll();
    goToSection(1);

    setTimeout(() => {
      triggerConfetti(60);
    }, 800);
  }, 2000);
}

// PARTICLES BG
(function createParticles() {
  const c = document.getElementById("particles");
  if (!c) return;
  const colors = ["#f472b6", "#a78bfa", "#fbbf24", "#34d399", "#60a5fa"];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    const size = Math.random() * 4 + 2;
    p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}%;background:${colors[Math.floor(Math.random() * colors.length)]};animation-duration:${Math.random() * 8 + 6}s;animation-delay:${Math.random() * 6}s;`;
    c.appendChild(p);
  }
})();

// LIGHTBOX
function openLightbox(el) {
  const lightboxImg = document.getElementById("lightbox-img");
  const lightbox = document.getElementById("lightbox");
  if (lightboxImg && lightbox) {
    lightboxImg.src = el.querySelector("img").src;
    lightbox.classList.add("active");
  }
}

// MUSIC
const musicBtn = document.getElementById("musicBtn");
const bgMusic = document.getElementById("bgMusic");
let musicPlaying = false;

if (bgMusic) bgMusic.volume = 0.3;

function playMusic() {
  if (!bgMusic || musicPlaying) return;
  bgMusic
    .play()
    .then(() => {
      musicPlaying = true;
      if (musicBtn) musicBtn.classList.add("playing");
    })
    .catch(() => {});
}

if (musicBtn) {
  musicBtn.addEventListener("click", () => {
    if (!bgMusic || !isUnlocked) return;
    if (musicPlaying) {
      bgMusic.pause();
      musicBtn.classList.remove("playing");
      musicPlaying = false;
    } else {
      playMusic();
    }
  });
}

// CONFETTI GENERATOR
function triggerConfetti(count = 60) {
  const colors = [
    "#f472b6",
    "#a78bfa",
    "#fbbf24",
    "#34d399",
    "#60a5fa",
    "#fb923c",
    "#f43f5e",
  ];
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "confetti-piece";
    const size = Math.random() * 10 + 5;
    const isCircle = Math.random() > 0.5;
    el.style.cssText = `left:${Math.random() * 100}vw;top:-10px;width:${size}px;height:${isCircle ? size : size * 2.5}px;background:${colors[Math.floor(Math.random() * colors.length)]};border-radius:${isCircle ? "50%" : "2px"};animation-duration:${Math.random() * 2 + 2}s;animation-delay:${Math.random() * 0.8}s;`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }
}

function triggerSurprise() {
  triggerConfetti(200);
}

// ================================
// PHOTO CAROUSEL OTOMATIS
// ================================

// GANTI path & caption di bawah ini sesuai foto Ayah kamu.
// Taruh file fotonya di folder "Photos/" (sejajar dengan index.html).
const photoData = [
  { src: "ayah.png" },
  { src: "a.jpeg" },
  { src: "y.jpeg" },
  { src: "ah.jpeg" },
];

let carouselIndex = 0;
let carouselTimer = null;
const CAROUSEL_DELAY = 4000;

const carouselTrack = document.getElementById("carouselTrack");
const carouselDots = document.getElementById("carouselDots");

function renderCarousel() {
  if (!carouselTrack || !carouselDots) return;

  carouselTrack.innerHTML = photoData
    .map(
      (p, i) => `
    <div class="carousel-slide" onclick="openLightbox(this)">
      <img src="${p.src}" alt="${p.caption || p.title || "Foto Ayah"}">
      ${
        p.caption || p.title || p.desc
          ? `<div class="carousel-caption"><p>${p.caption || p.title || p.desc}</p></div>`
          : ""
      }
    </div>
  `,
    )
    .join("");

  // Buat indikator titik (dots) di bawahnya
  carouselDots.innerHTML = photoData
    .map(
      (_, i) => `
      <button class="carousel-dot ${i === 0 ? "active" : ""}" 
              onclick="goToCarousel(${i})" 
              aria-label="Go to slide ${i + 1}"></button>
    `,
    )
    .join("");
}

function updateCarousel() {
  if (!carouselTrack) return;
  carouselTrack.style.transform = `translateX(-${carouselIndex * 100}%)`;
  document.querySelectorAll(".carousel-dot").forEach((d, i) => {
    d.classList.toggle("active", i === carouselIndex);
  });
}

function carouselGoTo(index) {
  carouselIndex = (index + photoData.length) % photoData.length;
  updateCarousel();
  resetCarouselAutoplay();
}

function carouselNext() {
  carouselGoTo(carouselIndex + 1);
}

function carouselPrev() {
  carouselGoTo(carouselIndex - 1);
}

function startCarouselAutoplay() {
  clearInterval(carouselTimer);
  carouselTimer = setInterval(() => {
    carouselIndex = (carouselIndex + 1) % photoData.length;
    updateCarousel();
  }, CAROUSEL_DELAY);
}

function stopCarouselAutoplay() {
  clearInterval(carouselTimer);
}

function resetCarouselAutoplay() {
  stopCarouselAutoplay();
  startCarouselAutoplay();
}

renderCarousel();

// Autoplay carousel hanya jalan saat section Photos sedang terlihat di layar,
// dan hanya setelah lilin ditiup (section-nya sudah unlocked).
const photoSection = document.getElementById("sec-photos");
if (photoSection) {
  const carouselObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && isUnlocked) {
          startCarouselAutoplay();
        } else {
          stopCarouselAutoplay();
        }
      });
    },
    { threshold: 0.5 },
  );
  carouselObserver.observe(photoSection);

  // Jeda autoplay saat foto di-hover / disentuh (biar nyaman dilihat manual)
  const carouselEl = document.getElementById("photoCarousel");
  if (carouselEl) {
    carouselEl.addEventListener("mouseenter", stopCarouselAutoplay);
    carouselEl.addEventListener("mouseleave", () => {
      if (isUnlocked) startCarouselAutoplay();
    });
  }
}

// INIT LUCIDE ICONS
if (typeof lucide !== "undefined") {
  lucide.createIcons();
} else {
  window.addEventListener("load", () => {
    if (typeof lucide !== "undefined") lucide.createIcons();
  });
}
