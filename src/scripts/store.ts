import { christmasClock } from "#source/christmas-clock.ts";
import { copy, formatCopyText } from "#source/copy.ts";

enum BookTurn {
  LEAVING = "leaving",
  NEXT = "next",
  PREVIOUS = "previous",
}

enum Theme {
  DARK = "dark",
  LIGHT = "light",
}

const ACTIVE_SECTION_OFFSET_IN_PIXELS = 96;
const BOOK_INTERVAL_IN_MILLISECONDS = 4500;
const BOTTOM_TOLERANCE_IN_PIXELS = 4;
const COUNTDOWN_INTERVAL_IN_MILLISECONDS = 1000;
const HASH_SCROLL_DELAY_IN_MILLISECONDS = 50;
const LEAF_FALLBACK_DELAY_IN_MILLISECONDS = 900;
const NAVIGATION_BAR_GAP_IN_PIXELS = 4;
const TWO_DIGIT_LENGTH = 2;
const WIDE_BOOK_STEP_COUNT = 2;
const bookSideAttributes = [
  "data-left",
  "data-right",
  "data-under-left",
  "data-under-right",
] as const;
const themeStorageKey = "natal-theme";
const store = requiredElement<HTMLElement>('[data-part="store"]');
const scroller = requiredElement<HTMLElement>('[data-part="scroll-root"]');
const themeToggle = requiredElement<HTMLButtonElement>('[data-part="theme-toggle"]');
const navigationBar = requiredElement<HTMLElement>('[data-part="navigation-bar"]');
const navigationLinks = [
  ...document.querySelectorAll<HTMLAnchorElement>('[data-part="navigation-link"]'),
];
const sectionIds = navigationLinks.map((link) => link.dataset["section"] ?? "");
const previewGallery = requiredElement<HTMLElement>('[data-part="preview-gallery"]');
const previewTabs = [...document.querySelectorAll<HTMLButtonElement>('[data-part="preview-tab"]')];
const previewPill = requiredElement<HTMLElement>('[data-part="preview-pill"]');
const previewOverlays = [
  ...document.querySelectorAll<HTMLElement>('[data-part="preview-overlay"]'),
];
const book = requiredElement<HTMLElement>('[data-part="book"]');
const bookSheets = [...document.querySelectorAll<HTMLElement>('[data-part="book-sheet"]')];
const bookPreviousButton = requiredElement<HTMLButtonElement>('[data-part="book-previous"]');
const bookNextButton = requiredElement<HTMLButtonElement>('[data-part="book-next"]');
const bookWide = globalThis.matchMedia("(min-width: 40rem)");
const bookMotion = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
const offerSlides = [...document.querySelectorAll<HTMLElement>('[data-part="offer-slide"]')];
const offerThumbs = [...document.querySelectorAll<HTMLButtonElement>('[data-part="offer-thumb"]')];
const offerLabel = requiredElement<HTMLElement>('[data-part="offer-label"]');
const faqItems = [...document.querySelectorAll<HTMLElement>('[data-part="faq-item"]')];
const advent = document.querySelector<HTMLElement>('[data-part="advent"]');
const countdownTitle = document.querySelector<HTMLElement>('[data-part="countdown-title"]');
const countdownUnits = requiredElement<HTMLElement>('[data-part="countdown-units"]');
const countdownDigits = [
  ...document.querySelectorAll<HTMLElement>('[data-part="countdown-digit"]'),
];
const dayCells = [...document.querySelectorAll<HTMLElement>('[data-part="day-cell"]')];
const finalEyebrow = requiredElement<HTMLElement>('[data-part="final-eyebrow"]');
const finalEyebrowText = requiredElement<HTMLElement>('[data-part="final-eyebrow-text"]');
const revealElements = [...document.querySelectorAll<HTMLElement>(".reveal")];
const lazyImageSelector = 'img[loading="lazy"]';
const lazyImageSections = new Set<Element>();
for (const image of document.querySelectorAll(lazyImageSelector)) {
  const section = image.closest("section");
  if (section == null || section.contains(book)) {
    continue;
  }
  lazyImageSections.add(section);
}
let bookIndex = 0;
let isBookNear = false;
let isBookTurning = false;
const timers: Timers = {};

function applyTheme(theme: Theme): void {
  const isDark = theme === Theme.DARK;
  store.dataset["theme"] = theme;
  themeToggle.setAttribute(
    "aria-label",
    isDark ? copy.text.themeLightLabel : copy.text.themeDarkLabel,
  );
  themeToggle.setAttribute("title", isDark ? copy.text.themeLightTitle : copy.text.themeDarkTitle);
}

function bookStep(): number {
  return bookWide.matches ? WIDE_BOOK_STEP_COUNT : 1;
}

function clearBookRoles(): void {
  for (const sheet of bookSheets) {
    for (const attribute of bookSideAttributes) {
      sheet.toggleAttribute(attribute, false);
    }
    delete sheet.dataset["turn"];
  }
}

function currentTheme(): Theme {
  return store.dataset["theme"] === Theme.DARK ? Theme.DARK : Theme.LIGHT;
}

function finalCountdownText(days: number): string {
  switch (days) {
    case 0: {
      return copy.text.finalCountdownToday;
    }
    case 1: {
      return copy.text.finalCountdownOne;
    }
  }
  return formatCopyText(copy.text.finalCountdownMany, { days });
}

function loadImage(image: HTMLImageElement | null): void {
  if (image == null) {
    return;
  }
  image.loading = "eager";
}

function loadSectionImages(section: Element): void {
  for (const image of section.querySelectorAll<HTMLImageElement>(lazyImageSelector)) {
    image.loading = "eager";
  }
}

function markSheet(sheet: HTMLElement, side: string, turn: BookTurn | null): void {
  sheet.toggleAttribute(side, true);
  if (turn != null) {
    sheet.dataset["turn"] = turn;
  }
}

function placePreviewPill(): void {
  const selected = previewTabs.find((tab) => tab.getAttribute("aria-selected") === "true");
  if (selected == null) {
    return;
  }
  previewPill.style.left = `${String(selected.offsetLeft)}px`;
  previewPill.style.top = `${String(selected.offsetTop)}px`;
  previewPill.style.width = `${String(selected.offsetWidth)}px`;
  previewPill.style.height = `${String(selected.offsetHeight)}px`;
}

function prepareColorPages(): void {
  previewGallery.toggleAttribute("data-color-ready", true);
  prepareBookImages(true);
}

function prepareBookImages(shouldIncludeColor = previewGallery.dataset["mode"] === "color"): void {
  if (!isBookNear) {
    return;
  }
  const { start, step } = spreadAt(bookIndex);
  for (const offset of [-step, 0, step]) {
    const spread = spreadAt(start + offset);
    for (let index = spread.start; index < spread.start + spread.step; index += 1) {
      const sheet = sheetAt(index);
      loadImage(sheet?.querySelector<HTMLImageElement>(".page-art > img") ?? null);
      if (!shouldIncludeColor) {
        continue;
      }
      loadImage(
        sheet?.querySelector<HTMLImageElement>('[data-part="preview-overlay"] img') ?? null,
      );
    }
  }
}

function renderCountdown(): void {
  const clock = christmasClock(new Date());
  if (advent != null) {
    advent.hidden = !clock.isInSeason;
  }
  if (!clock.isInSeason || countdownTitle == null) {
    return;
  }
  const values: Readonly<Record<string, number>> = clock.remaining;
  setText(
    countdownTitle,
    clock.isChristmas ? copy.text.countdownChristmasTitle : copy.text.countdownComingTitle,
  );
  countdownUnits.hidden = clock.isChristmas;
  for (const digit of countdownDigits) {
    const value = values[digit.dataset["unit"] ?? ""] ?? 0;
    if (!setText(digit, String(value).padStart(TWO_DIGIT_LENGTH, "0"))) {
      continue;
    }
    restartState(digit, "data-changing");
  }
  for (const cell of dayCells) {
    const dayNumber = Number(cell.dataset["day"]);
    cell.toggleAttribute("data-done", clock.dayOfDecemberNumber > dayNumber);
    cell.toggleAttribute("data-today", clock.dayOfDecemberNumber === dayNumber);
    if (clock.dayOfDecemberNumber === dayNumber) {
      cell.setAttribute("aria-current", "date");
    } else {
      cell.removeAttribute("aria-current");
    }
  }
}

function renderFinalEyebrow(): void {
  const { daysUntilChristmasCount } = christmasClock(new Date());
  setText(finalEyebrowText, finalCountdownText(daysUntilChristmasCount));
  finalEyebrow.toggleAttribute("data-pending", false);
}

function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (element == null) {
    throw new Error(`Missing ${selector}`);
  }
  return element;
}

function restartState(element: HTMLElement, attribute: string): void {
  element.toggleAttribute(attribute, false);
  element.getBoundingClientRect();
  element.toggleAttribute(attribute, true);
}

function scheduleBook(): void {
  globalThis.clearInterval(timers.book);
  timers.book = globalThis.setInterval(() => {
    void turnBook(1);
  }, BOOK_INTERVAL_IN_MILLISECONDS);
}

function scrollToHash(): void {
  globalThis.clearTimeout(timers.hash);
  const id = globalThis.location.hash.slice(1);
  if (id.length === 0) {
    scroller.scrollTo({ top: 0 });
    return;
  }
  timers.hash = globalThis.setTimeout(() => {
    document
      .querySelector(`#${CSS.escape(id)}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, HASH_SCROLL_DELAY_IN_MILLISECONDS);
}

function setFaqItem(item: HTMLElement, isOpen: boolean): void {
  item.toggleAttribute("data-open", isOpen);
  item.querySelector('[data-part="faq-button"]')?.setAttribute("aria-expanded", String(isOpen));
  const panel = item.querySelector<HTMLElement>('[data-part="faq-panel"]');
  if (panel != null) {
    panel.inert = !isOpen;
  }
}

function setPreviewMode(mode: string): void {
  previewGallery.dataset["mode"] = mode;
  for (const tab of previewTabs) {
    tab.setAttribute("aria-selected", String(tab.dataset["mode"] === mode));
  }
  for (const overlay of previewOverlays) {
    overlay.setAttribute("aria-hidden", String(mode !== "color"));
  }
  placePreviewPill();
  if (mode === "color") {
    prepareColorPages();
    return;
  }
  prepareBookImages();
}

function setText(element: HTMLElement, text: string): boolean {
  if (element.textContent === text) {
    return false;
  }
  element.textContent = text;
  return true;
}

function sheetAt(index: number): HTMLElement | null {
  return bookSheets[index] ?? null;
}

function showBook(): void {
  const { start, step } = spreadAt(bookIndex);
  bookIndex = start;
  clearBookRoles();
  prepareBookImages();
  const left = sheetAt(start);
  const right = sheetAt(start + step - 1);
  if (step === 1) {
    right?.toggleAttribute("data-right", true);
    return;
  }
  left?.toggleAttribute("data-left", true);
  if (right != null && right !== left) {
    right.toggleAttribute("data-right", true);
  }
}

function showOfferSlide(index: number): void {
  for (const [position, slide] of offerSlides.entries()) {
    slide.hidden = position !== index;
  }
  for (const [position, thumb] of offerThumbs.entries()) {
    const isActive = position === index;
    thumb.setAttribute("aria-pressed", String(isActive));
    thumb.toggleAttribute("data-active", isActive);
  }
  const current = offerSlides[index];
  if (current == null) {
    return;
  }
  offerLabel.textContent = current.dataset["label"] ?? "";
  restartState(current, "data-entering");
}

function spreadAt(index: number): BookSpread {
  const step = bookStep();
  const spreadCount = Math.max(1, Math.ceil(bookSheets.length / step));
  const spread = ((Math.floor(index / step) % spreadCount) + spreadCount) % spreadCount;
  return { start: spread * step, step };
}

function tickCountdown(): void {
  renderCountdown();
  renderFinalEyebrow();
}

async function turnBook(direction: number): Promise<void> {
  if (isBookTurning || bookSheets.length === 0) {
    return;
  }
  const current = spreadAt(bookIndex);
  const incoming = spreadAt(bookIndex + direction * current.step);
  if (incoming.start === current.start) {
    return;
  }
  const currentLeft = sheetAt(current.start);
  const currentRight = sheetAt(current.start + current.step - 1);
  const nextLeft = sheetAt(incoming.start);
  const nextRight = sheetAt(incoming.start + incoming.step - 1);
  const isSpreadMissing =
    currentRight == null ||
    nextRight == null ||
    (current.step === WIDE_BOOK_STEP_COUNT && (currentLeft == null || nextLeft == null));
  if (bookMotion.matches || isSpreadMissing) {
    bookIndex = incoming.start;
    showBook();
    return;
  }
  isBookTurning = true;
  clearBookRoles();
  const turn = direction > 0 ? BookTurn.NEXT : BookTurn.PREVIOUS;
  let turningSheet = currentRight;
  if (current.step === 1) {
    markSheet(currentRight, "data-right", turn);
    markSheet(nextRight, "data-under-right", null);
  } else if (direction > 0 && currentLeft != null && nextLeft != null) {
    markSheet(currentLeft, "data-left", BookTurn.LEAVING);
    markSheet(currentRight, "data-right", BookTurn.NEXT);
    markSheet(nextRight, "data-under-right", null);
    markSheet(nextLeft, "data-under-left", null);
  } else if (currentLeft != null && nextLeft != null) {
    markSheet(currentRight, "data-right", BookTurn.LEAVING);
    markSheet(currentLeft, "data-left", BookTurn.PREVIOUS);
    markSheet(nextLeft, "data-under-left", null);
    markSheet(nextRight, "data-under-right", null);
    turningSheet = currentLeft;
  }
  await waitLeaf(turningSheet, direction > 0 ? "leaf-next" : "leaf-previous");
  bookIndex = incoming.start;
  showBook();
  isBookTurning = false;
}

function updateActiveSection(): void {
  const line = scroller.getBoundingClientRect().top + ACTIVE_SECTION_OFFSET_IN_PIXELS;
  const isAtBottom =
    scroller.scrollTop + scroller.clientHeight >=
    scroller.scrollHeight - BOTTOM_TOLERANCE_IN_PIXELS;
  let current: string | null = null;
  if (isAtBottom) {
    current = sectionIds.at(-1) ?? null;
  } else {
    for (const id of sectionIds) {
      const section = document.querySelector(`#${CSS.escape(id)}`);
      if (section == null || section.getBoundingClientRect().top > line) {
        continue;
      }
      current = id;
    }
  }
  let activeLink: HTMLAnchorElement | null = null;
  for (const link of navigationLinks) {
    if (link.dataset["section"] === current) {
      link.setAttribute("aria-current", "true");
      activeLink = link;
    } else {
      link.removeAttribute("aria-current");
    }
  }
  navigationBar.hidden = activeLink === null;
  if (activeLink == null) {
    return;
  }
  navigationBar.style.left = `${String(activeLink.offsetLeft)}px`;
  navigationBar.style.width = `${String(activeLink.offsetWidth)}px`;
  navigationBar.style.top = `${String(activeLink.offsetTop + activeLink.offsetHeight + NAVIGATION_BAR_GAP_IN_PIXELS)}px`;
}

function waitLeaf(sheet: HTMLElement, animationName: string): Promise<void> {
  const paper = sheet.querySelector(".book-paper");
  return new Promise((resolve) => {
    let isSettled = false;
    const timer = globalThis.setTimeout(finish, LEAF_FALLBACK_DELAY_IN_MILLISECONDS);
    paper?.addEventListener("animationend", onEnd);
    function finish(): void {
      if (isSettled) {
        return;
      }
      isSettled = true;
      globalThis.clearTimeout(timer);
      paper?.removeEventListener("animationend", onEnd);
      resolve();
    }
    function onEnd(event: Event): void {
      if (
        !(event instanceof AnimationEvent) ||
        event.target !== paper ||
        event.pseudoElement.length > 0 ||
        event.animationName !== animationName
      ) {
        return;
      }
      finish();
    }
  });
}

applyTheme(currentTheme());
themeToggle.addEventListener("click", () => {
  const next = currentTheme() === Theme.DARK ? Theme.LIGHT : Theme.DARK;
  themeToggle.dataset["switching"] = "";
  applyTheme(next);
  try {
    localStorage.setItem(themeStorageKey, next);
  } catch {
    themeToggle.dataset["themeUnsaved"] = "";
  }
});
scroller.addEventListener("scroll", updateActiveSection, { passive: true });
globalThis.addEventListener("resize", updateActiveSection);
globalThis.addEventListener("hashchange", scrollToHash);
for (const tab of previewTabs) {
  tab.addEventListener("click", () => {
    setPreviewMode(tab.dataset["mode"] ?? "line");
  });
  if (tab.dataset["mode"] !== "color") {
    continue;
  }
  for (const eventName of ["focus", "pointerenter"]) {
    tab.addEventListener(eventName, prepareColorPages);
  }
}
bookPreviousButton.addEventListener("click", () => {
  void turnBook(-1);
  scheduleBook();
});
bookNextButton.addEventListener("click", () => {
  void turnBook(1);
  scheduleBook();
});
book.addEventListener("mouseenter", () => {
  globalThis.clearInterval(timers.book);
});
book.addEventListener("mouseleave", scheduleBook);
bookWide.addEventListener("change", () => {
  if (isBookTurning) {
    return;
  }
  showBook();
});
showBook();
scheduleBook();
globalThis.addEventListener("resize", placePreviewPill);
for (const [position, thumb] of offerThumbs.entries()) {
  thumb.addEventListener("click", () => {
    showOfferSlide(position);
  });
}
for (const item of faqItems) {
  item.querySelector('[data-part="faq-button"]')?.addEventListener("click", () => {
    const isOpen = item.dataset["open"] == null;
    for (const other of faqItems) {
      setFaqItem(other, other === item && isOpen);
    }
  });
}
tickCountdown();
globalThis.setInterval(tickCountdown, COUNTDOWN_INTERVAL_IN_MILLISECONDS);
const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) {
        continue;
      }
      entry.target.toggleAttribute("data-visible", true);
      revealObserver.unobserve(entry.target);
    }
  },
  { root: scroller, rootMargin: "-60px" },
);
for (const element of revealElements) {
  revealObserver.observe(element);
}
const imageObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) {
        continue;
      }
      imageObserver.unobserve(entry.target);
      if (entry.target === book) {
        isBookNear = true;
        prepareBookImages();
        continue;
      }
      loadSectionImages(entry.target);
    }
  },
  { root: scroller, rootMargin: "0px 0px 25% 0px" },
);
imageObserver.observe(book);
for (const section of lazyImageSections) {
  imageObserver.observe(section);
}
setPreviewMode(previewGallery.dataset["mode"] ?? "line");
updateActiveSection();
scrollToHash();
await document.fonts.ready;
placePreviewPill();
updateActiveSection();

type BookSpread = {
  start: number;
  step: number;
};

type TimerHandle = ReturnType<typeof globalThis.setTimeout>;

type Timers = {
  book?: TimerHandle;
  hash?: TimerHandle;
};
