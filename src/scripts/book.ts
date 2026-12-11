import { requiredElement } from "#scripts/elements.ts";

enum BookTurn {
  LEAVING = "leaving",
  NEXT = "next",
  PREVIOUS = "previous",
}

const BOOK_INTERVAL_IN_MILLISECONDS = 4500;
const LEAF_FALLBACK_DELAY_IN_MILLISECONDS = 900;
const WIDE_BOOK_STEP_COUNT = 2;
const bookSideAttributes = [
  "data-left",
  "data-right",
  "data-under-left",
  "data-under-right",
] as const;
const scroller = requiredElement<HTMLElement>('[data-part="scroll-root"]');
const previewGallery = requiredElement<HTMLElement>('[data-part="preview-gallery"]');
const book = requiredElement<HTMLElement>('[data-part="book"]');
const bookSheets = [...document.querySelectorAll<HTMLElement>('[data-part="book-sheet"]')];
const bookPreviousButton = requiredElement<HTMLButtonElement>('[data-part="book-previous"]');
const bookNextButton = requiredElement<HTMLButtonElement>('[data-part="book-next"]');
const bookWide = globalThis.matchMedia("(min-width: 40rem)");
const bookMotion = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
const timers: BookTimers = {};
let bookIndex = 0;
let isBookNear = false;
let isBookTurning = false;

export function prepareBookImages(
  shouldIncludeColor = previewGallery.dataset["mode"] === "color",
): void {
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

function loadImage(image: HTMLImageElement | null): void {
  if (image == null) {
    return;
  }
  image.loading = "eager";
}

function markSheet(sheet: HTMLElement, side: string, turn: BookTurn | null): void {
  sheet.toggleAttribute(side, true);
  if (turn != null) {
    sheet.dataset["turn"] = turn;
  }
}

function scheduleBook(): void {
  globalThis.clearInterval(timers.book);
  timers.book = globalThis.setInterval(() => {
    void turnBook(1);
  }, BOOK_INTERVAL_IN_MILLISECONDS);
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

function spreadAt(index: number): BookSpread {
  const step = bookStep();
  const spreadCount = Math.max(1, Math.ceil(bookSheets.length / step));
  const spread = ((Math.floor(index / step) % spreadCount) + spreadCount) % spreadCount;
  return { start: spread * step, step };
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

const bookObserver = new IntersectionObserver(
  (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) {
      return;
    }
    bookObserver.unobserve(book);
    isBookNear = true;
    prepareBookImages();
  },
  { root: scroller, rootMargin: "0px 0px 25% 0px" },
);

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
bookObserver.observe(book);

type BookSpread = {
  start: number;
  step: number;
};

type BookTimers = {
  book?: TimerHandle;
};

type TimerHandle = ReturnType<typeof globalThis.setTimeout>;
