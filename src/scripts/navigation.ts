import { requiredElement } from "#scripts/elements.ts";

const ACTIVE_SECTION_OFFSET_IN_PIXELS = 96;
const BOTTOM_TOLERANCE_IN_PIXELS = 4;
const HASH_SCROLL_DELAY_IN_MILLISECONDS = 50;
const NAVIGATION_BAR_GAP_IN_PIXELS = 4;
const scroller = requiredElement<HTMLElement>('[data-part="scroll-root"]');
const navigationBar = requiredElement<HTMLElement>('[data-part="navigation-bar"]');
const navigationLinks = [
  ...document.querySelectorAll<HTMLAnchorElement>('[data-part="navigation-link"]'),
];
const sectionIds = navigationLinks.map((link) => link.dataset["section"] ?? "");
const timers: NavigationTimers = {};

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

scroller.addEventListener("scroll", updateActiveSection, { passive: true });
globalThis.addEventListener("resize", updateActiveSection);
globalThis.addEventListener("hashchange", scrollToHash);
updateActiveSection();
scrollToHash();
await document.fonts.ready;
updateActiveSection();

type NavigationTimers = {
  hash?: TimerHandle;
};

type TimerHandle = ReturnType<typeof globalThis.setTimeout>;
