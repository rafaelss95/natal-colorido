import { requiredElement } from '#scripts/elements';

const ACTIVE_SECTION_OFFSET_IN_PIXELS = 96;
const BOTTOM_TOLERANCE_IN_PIXELS = 4;
const HASH_SCROLL_DELAY_IN_MILLISECONDS = 50;
const logoLink = requiredElement('[data-part="logo"]', HTMLAnchorElement);
const scroller = requiredElement('[data-part="scroll-root"]', HTMLElement);
const navigationBar = requiredElement('[data-part="navigation-bar"]', HTMLElement);
const mobileLinks = [
  ...document.querySelectorAll<HTMLAnchorElement>('[data-part="mobile-menu-link"]'),
];
const navigationLinks = [
  ...document.querySelectorAll<HTMLAnchorElement>('[data-part="navigation-link"]'),
];
const sectionIds = navigationLinks.map((link) => link.dataset.section ?? '');
const timers: NavigationTimers = {};

function isPlainClick(event: MouseEvent): boolean {
  return event.button === 0 && !hasModifierKey(event);
}

function hasModifierKey(event: MouseEvent): boolean {
  return event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
}

function returnToTop(event: MouseEvent): void {
  if (!isPlainClick(event) || logoLink.pathname !== globalThis.location.pathname) {
    return;
  }
  event.preventDefault();
  if (globalThis.location.hash.length > 0) {
    globalThis.history.pushState(null, '', logoLink.pathname);
  }
  scroller.scrollTo({ behavior: 'smooth', top: 0 });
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
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, HASH_SCROLL_DELAY_IN_MILLISECONDS);
}

function currentSectionId(): string | null {
  const isAtBottom =
    scroller.scrollTop + scroller.clientHeight >=
    scroller.scrollHeight - BOTTOM_TOLERANCE_IN_PIXELS;
  if (isAtBottom) {
    return sectionIds.at(-1) ?? null;
  }
  const line = scroller.getBoundingClientRect().top + ACTIVE_SECTION_OFFSET_IN_PIXELS;
  let current: string | null = null;
  for (const id of sectionIds) {
    const section = document.querySelector(`#${CSS.escape(id)}`);
    if (section == null || section.getBoundingClientRect().top > line) {
      continue;
    }
    current = id;
  }
  return current;
}

function updateActiveSection(): void {
  const current = currentSectionId();
  let activeLink: HTMLAnchorElement | null = null;
  for (const link of navigationLinks) {
    if (link.dataset.section === current) {
      link.setAttribute('aria-current', 'true');
      activeLink = link;
    } else {
      link.removeAttribute('aria-current');
    }
  }
  for (const link of mobileLinks) {
    if (link.dataset.section === current) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  }
  navigationBar.hidden = activeLink === null;
  if (activeLink == null) {
    return;
  }
  navigationBar.style.left = `${String(activeLink.offsetLeft)}px`;
  navigationBar.style.width = `${String(activeLink.offsetWidth)}px`;
  navigationBar.style.top = `${String(activeLink.offsetTop + activeLink.offsetHeight)}px`;
}

scroller.addEventListener('scroll', updateActiveSection, { passive: true });
globalThis.addEventListener('resize', updateActiveSection);
globalThis.addEventListener('hashchange', scrollToHash);
logoLink.addEventListener('click', returnToTop);
updateActiveSection();
if (globalThis.location.hash.length > 0) {
  scrollToHash();
}
await document.fonts.ready;
updateActiveSection();

type NavigationTimers = { hash?: TimerHandle };

type TimerHandle = ReturnType<typeof globalThis.setTimeout>;
