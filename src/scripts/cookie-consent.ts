import { trackClick } from '#scripts/ad-reference';
import { requiredElement } from '#scripts/elements';
import { startSessionReplay } from '#scripts/session-replay';
import { onShortcut } from '#scripts/shortcuts';
import {
  CookieChoice,
  cookieChoiceFrom,
  COOKIE_CHOICE_STORAGE_KEY,
  COOKIE_REFUSED_EVENT_NAME,
  isCookieChoiceAccepted,
} from '#source/cookie-consent';
import { Shortcut } from '#source/typed-shortcut';

const acceptButton = requiredElement<HTMLButtonElement>('[data-part="cookie-accept"]');
const banner = requiredElement<HTMLElement>('[data-part="cookie-banner"]');
const refuseButton = requiredElement<HTMLButtonElement>('[data-part="cookie-refuse"]');

function applyChoice(choice: CookieChoice): void {
  banner.hidden = true;
  switch (choice) {
    case CookieChoice.ACCEPTED:
      startSessionReplay();
      trackClick();
      return;
    case CookieChoice.REFUSED:
      document.dispatchEvent(new Event(COOKIE_REFUSED_EVENT_NAME));
  }
}

function readChoice(): CookieChoice | null {
  try {
    return cookieChoiceFrom(localStorage.getItem(COOKIE_CHOICE_STORAGE_KEY));
  } catch {
    return null;
  }
}

function saveChoice(choice: CookieChoice): boolean {
  try {
    localStorage.setItem(COOKIE_CHOICE_STORAGE_KEY, choice);
    return true;
  } catch {
    return false;
  }
}

acceptButton.addEventListener('click', () => {
  saveChoice(CookieChoice.ACCEPTED);
  applyChoice(CookieChoice.ACCEPTED);
});
refuseButton.addEventListener('click', () => {
  saveChoice(CookieChoice.REFUSED);
  applyChoice(CookieChoice.REFUSED);
});

function syncChoice(): void {
  const choice = readChoice();
  switch (choice) {
    case CookieChoice.ACCEPTED:
      if (banner.hidden) {
        return;
      }
      applyChoice(choice);
      return;
    case CookieChoice.REFUSED:
      applyChoice(choice);
      return;
    case null:
      banner.hidden = false;
  }
}

globalThis.addEventListener('storage', (event) => {
  if (event.key == null || event.key === COOKIE_CHOICE_STORAGE_KEY) {
    syncChoice();
  }
});
globalThis.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    syncChoice();
  }
});
const savedChoice = readChoice();
if (isCookieChoiceAccepted(savedChoice)) {
  startSessionReplay();
  trackClick();
}
if (document.querySelector('[data-part="cookie-preview"]') != null) {
  onShortcut(Shortcut.COOKIES, previewBanner);
  document.addEventListener('click', (event) => {
    if (
      event.target instanceof Element &&
      event.target.closest('[data-part="cookie-preview"]') != null
    ) {
      previewBanner();
    }
  });
}

function previewBanner(): void {
  banner.hidden = false;
}
