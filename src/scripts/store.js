const store = document.getElementById("store");
const scroller = document.querySelector("[data-scroll-root]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const navBar = document.querySelector("[data-nav-bar]");
const navLinks = [...document.querySelectorAll("[data-nav-link]")];
const sectionIds = navLinks.map((link) => link.dataset.navLink);
const themeStorageKey = "natal-theme";

function currentTheme() {
  return store.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function applyTheme(theme) {
  const dark = theme === "dark";
  store.setAttribute("data-theme", theme);
  themeToggle.setAttribute("aria-label", dark ? "Usar tema claro" : "Usar tema escuro");
  themeToggle.setAttribute("title", dark ? "Tema claro" : "Tema escuro");
}

applyTheme(currentTheme());

themeToggle.addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  themeToggle.classList.add("is-switching");
  applyTheme(next);
  try {
    localStorage.setItem(themeStorageKey, next);
  } catch (error) {}
});

function updateActiveSection() {
  const line = scroller.getBoundingClientRect().top + 96;
  const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4;
  let current = null;

  if (atBottom) {
    current = sectionIds[sectionIds.length - 1];
  } else {
    for (const id of sectionIds) {
      const section = document.getElementById(id);
      if (section && section.getBoundingClientRect().top <= line) {
        current = id;
      }
    }
  }

  let activeLink = null;
  for (const link of navLinks) {
    if (link.dataset.navLink === current) {
      link.setAttribute("aria-current", "true");
      activeLink = link;
    } else {
      link.removeAttribute("aria-current");
    }
  }

  navBar.hidden = activeLink === null;
  if (activeLink) {
    navBar.style.left = `${activeLink.offsetLeft}px`;
    navBar.style.width = `${activeLink.offsetWidth}px`;
    navBar.style.top = `${activeLink.offsetTop + activeLink.offsetHeight + 4}px`;
  }
}

let hashTimer = 0;

function scrollToHash() {
  window.clearTimeout(hashTimer);
  const id = window.location.hash.slice(1);
  if (!id) {
    scroller.scrollTo({ top: 0 });
    return;
  }
  hashTimer = window.setTimeout(() => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, 50);
}

scroller.addEventListener("scroll", updateActiveSection, { passive: true });
window.addEventListener("resize", updateActiveSection);
window.addEventListener("hashchange", scrollToHash);

const previewGallery = document.querySelector("[data-preview-gallery]");
const previewTabs = [...document.querySelectorAll("[data-preview-tab]")];
const previewPill = document.querySelector("[data-preview-pill]");
const previewOverlays = [...document.querySelectorAll("[data-preview-overlay]")];

function placePreviewPill() {
  const selected = previewTabs.find((tab) => tab.getAttribute("aria-selected") === "true");
  if (!selected) {
    return;
  }
  previewPill.style.left = `${selected.offsetLeft}px`;
  previewPill.style.top = `${selected.offsetTop}px`;
  previewPill.style.width = `${selected.offsetWidth}px`;
  previewPill.style.height = `${selected.offsetHeight}px`;
}

function setPreviewMode(mode) {
  previewGallery.setAttribute("data-mode", mode);
  for (const tab of previewTabs) {
    tab.setAttribute("aria-selected", String(tab.dataset.previewTab === mode));
  }
  for (const overlay of previewOverlays) {
    overlay.setAttribute("aria-hidden", String(mode !== "color"));
  }
  placePreviewPill();
}

for (const tab of previewTabs) {
  tab.addEventListener("click", () => setPreviewMode(tab.dataset.previewTab));
}

const book = document.querySelector("[data-book]");
const bookSheets = [...document.querySelectorAll("[data-book-sheet]")];
const bookPrev = document.querySelector("[data-book-prev]");
const bookNext = document.querySelector("[data-book-next]");
const bookWide = window.matchMedia("(min-width: 40rem)");
let bookIndex = 0;

function bookStep() {
  return bookWide.matches ? 2 : 1;
}

const bookMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let bookTurning = false;
let bookTimer = 0;

const bookRoles = [
  "is-left",
  "is-right",
  "is-under-left",
  "is-under-right",
  "is-turning-next",
  "is-turning-prev",
  "is-leaving",
];

function clearBookRoles() {
  for (const sheet of bookSheets) {
    sheet.classList.remove(...bookRoles);
  }
}

function spreadAt(index) {
  const step = bookStep();
  const count = bookSheets.length;
  const spreads = Math.max(1, Math.ceil(count / step));
  const spread = ((Math.floor(index / step) % spreads) + spreads) % spreads;
  return { start: spread * step, step, count };
}

function sheetAt(index) {
  if (index < 0 || index >= bookSheets.length) {
    return null;
  }
  return bookSheets[index];
}

function showBook() {
  const { start, step } = spreadAt(bookIndex);
  bookIndex = start;
  clearBookRoles();
  const left = sheetAt(start);
  const right = sheetAt(start + step - 1);
  if (step === 1) {
    right?.classList.add("is-right");
  } else {
    left?.classList.add("is-left");
    if (right && right !== left) {
      right.classList.add("is-right");
    }
  }
}

function waitLeaf(sheet, names) {
  const paper = sheet.querySelector(".book-paper");
  return new Promise((resolve) => {
    let settled = false;
    const timer = window.setTimeout(finish, 900);
    function finish() {
      if (settled) {
        return;
      }
      settled = true;
      window.clearTimeout(timer);
      paper.removeEventListener("animationend", onEnd);
      resolve();
    }
    function onEnd(event) {
      if (event.target !== paper || event.pseudoElement) {
        return;
      }
      if (!names.includes(event.animationName)) {
        return;
      }
      finish();
    }
    paper.addEventListener("animationend", onEnd);
  });
}

async function turnBook(direction) {
  if (bookTurning || bookSheets.length === 0) {
    return;
  }
  const current = spreadAt(bookIndex);
  const incoming = spreadAt(bookIndex + direction * current.step);
  if (incoming.start === current.start) {
    return;
  }
  if (bookMotion.matches) {
    bookIndex = incoming.start;
    showBook();
    return;
  }
  const curLeft = sheetAt(current.start);
  const curRight = sheetAt(current.start + current.step - 1);
  const nextLeft = sheetAt(incoming.start);
  const nextRight = sheetAt(incoming.start + incoming.step - 1);
  if (!curRight || !nextRight || (current.step === 2 && (!curLeft || !nextLeft))) {
    bookIndex = incoming.start;
    showBook();
    return;
  }
  bookTurning = true;
  clearBookRoles();
  const waits = [];
  if (current.step === 1) {
    curRight.classList.add("is-right", direction > 0 ? "is-turning-next" : "is-turning-prev");
    nextRight.classList.add("is-under-right");
    waits.push(waitLeaf(curRight, [direction > 0 ? "leaf-next" : "leaf-prev"]));
  } else if (direction > 0) {
    curLeft.classList.add("is-left", "is-leaving");
    curRight.classList.add("is-right", "is-turning-next");
    nextRight.classList.add("is-under-right");
    nextLeft.classList.add("is-under-left");
    waits.push(waitLeaf(curRight, ["leaf-next"]));
  } else {
    curRight.classList.add("is-right", "is-leaving");
    curLeft.classList.add("is-left", "is-turning-prev");
    nextLeft.classList.add("is-under-left");
    nextRight.classList.add("is-under-right");
    waits.push(waitLeaf(curLeft, ["leaf-prev"]));
  }
  await Promise.all(waits);
  bookIndex = incoming.start;
  showBook();
  bookTurning = false;
}

function scheduleBook() {
  window.clearInterval(bookTimer);
  bookTimer = window.setInterval(() => turnBook(1), 4500);
}

bookPrev.addEventListener("click", () => {
  turnBook(-1);
  scheduleBook();
});
bookNext.addEventListener("click", () => {
  turnBook(1);
  scheduleBook();
});
book.addEventListener("mouseenter", () => window.clearInterval(bookTimer));
book.addEventListener("mouseleave", scheduleBook);
bookWide.addEventListener("change", () => {
  if (bookTurning) {
    return;
  }
  showBook();
});
showBook();
scheduleBook();

window.addEventListener("resize", placePreviewPill);

const offerSlides = [...document.querySelectorAll("[data-offer-slide]")];
const offerThumbs = [...document.querySelectorAll("[data-offer-thumb]")];
const offerLabel = document.querySelector("[data-offer-label]");

function showOfferSlide(index) {
  offerSlides.forEach((slide, position) => {
    slide.hidden = position !== index;
  });
  offerThumbs.forEach((thumb, position) => {
    const active = position === index;
    thumb.setAttribute("aria-pressed", String(active));
    thumb.classList.toggle("is-active", active);
  });
  const current = offerSlides[index];
  offerLabel.textContent = current.dataset.label;
  current.classList.remove("is-entering");
  void current.offsetWidth;
  current.classList.add("is-entering");
}

offerThumbs.forEach((thumb, position) => {
  thumb.addEventListener("click", () => showOfferSlide(position));
});

const faqItems = [...document.querySelectorAll("[data-faq-item]")];

function setFaqItem(item, open) {
  item.classList.toggle("is-open", open);
  item.querySelector("[data-faq-button]").setAttribute("aria-expanded", String(open));
  item.querySelector("[data-faq-panel]").inert = !open;
}

for (const item of faqItems) {
  item.querySelector("[data-faq-button]").addEventListener("click", () => {
    const open = !item.classList.contains("is-open");
    for (const other of faqItems) {
      setFaqItem(other, other === item && open);
    }
  });
}

const advent = document.querySelector("[data-advent]");
const countdownTitle = document.querySelector("[data-countdown-title]");
const countdownUnits = document.querySelector("[data-countdown-units]");
const countdownDigits = [...document.querySelectorAll("[data-countdown-digit]")];
const dayCells = [...document.querySelectorAll("[data-day-cell]")];
const finalEyebrow = document.querySelector("[data-final-eyebrow]");
const finalEyebrowText = document.querySelector("[data-final-eyebrow-text]");

function setText(element, text) {
  if (element.textContent === text) {
    return false;
  }
  element.textContent = text;
  return true;
}

function nextChristmas(now) {
  const year = now.getMonth() === 11 && now.getDate() > 25 ? now.getFullYear() + 1 : now.getFullYear();
  return new Date(year, 11, 25);
}

function renderCountdown() {
  const now = new Date();
  const inSeason = now.getMonth() === 11 && now.getDate() <= 25;
  if (advent) {
    advent.hidden = !inSeason;
  }
  if (!inSeason || !countdownTitle) {
    return;
  }
  const isChristmas = now.getDate() === 25;
  const totalSeconds = Math.floor(Math.max(0, nextChristmas(now).getTime() - now.getTime()) / 1000);
  const values = {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };

  setText(countdownTitle, isChristmas ? "Feliz Natal!" : "O Natal está chegando");
  countdownUnits.hidden = isChristmas;

  for (const digit of countdownDigits) {
    const changed = setText(digit, String(values[digit.dataset.countdownDigit]).padStart(2, "0"));
    if (changed) {
      digit.classList.remove("is-changing");
      void digit.offsetWidth;
      digit.classList.add("is-changing");
    }
  }

  const dayOfDecember = now.getMonth() === 11 ? now.getDate() : 0;
  for (const cell of dayCells) {
    const day = Number(cell.dataset.day);
    cell.classList.toggle("is-done", dayOfDecember > day);
    cell.classList.toggle("is-today", dayOfDecember === day);
    if (dayOfDecember === day) {
      cell.setAttribute("aria-current", "date");
    } else {
      cell.removeAttribute("aria-current");
    }
  }
}

function renderFinalEyebrow() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let christmas = new Date(now.getFullYear(), 11, 25);
  if (today > christmas) {
    christmas = new Date(now.getFullYear() + 1, 11, 25);
  }
  const days = Math.round((christmas - today) / 86400000);
  let text = `Faltam ${days} dias para o Natal`;
  if (days === 0) {
    text = "Hoje é Natal!";
  } else if (days === 1) {
    text = "Falta 1 dia para o Natal";
  }
  setText(finalEyebrowText, text);
  finalEyebrow.removeAttribute("data-pending");
}

function tickCountdown() {
  renderCountdown();
  renderFinalEyebrow();
}

tickCountdown();
window.setInterval(tickCountdown, 1000);

const revealElements = [...document.querySelectorAll(".reveal")];

function revealMargin() {
  return "-60px";
}

if ("IntersectionObserver" in window) {
  const groups = new Map();
  for (const element of revealElements) {
    const margin = revealMargin();
    if (!groups.has(margin)) {
      groups.set(margin, []);
    }
    groups.get(margin).push(element);
  }
  for (const [margin, elements] of groups) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { root: scroller, rootMargin: margin },
    );
    for (const element of elements) {
      observer.observe(element);
    }
  }
} else {
  for (const element of revealElements) {
    element.classList.add("is-visible");
  }
}

setPreviewMode(previewGallery.getAttribute("data-mode"));
updateActiveSection();
scrollToHash();

if (document.fonts) {
  document.fonts.ready.then(() => {
    placePreviewPill();
    updateActiveSection();
  });
}
