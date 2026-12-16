import { trackClick } from '#scripts/ad-reference';
import { requiredElement } from '#scripts/elements';
import { startSessionReplay } from '#scripts/session-replay';
import { onShortcut } from '#scripts/shortcuts';
import {
  CookieChoice,
  COOKIE_ACCEPTED_EVENT_NAME,
  cookieChoiceFrom,
  COOKIE_CHOICE_STORAGE_KEY,
  isCookieChoiceAccepted,
} from '#source/cookie-consent';
import { Shortcut } from '#source/typed-shortcut';

const acceptButton = requiredElement<HTMLButtonElement>('[data-part="cookie-accept"]');
const banner = requiredElement<HTMLElement>('[data-part="cookie-banner"]');
const refuseButton = requiredElement<HTMLButtonElement>('[data-part="cookie-refuse"]');

function applyChoice(choice: CookieChoice): void {
  banner.hidden = true;
  if (!isCookieChoiceAccepted(choice)) {
    return;
  }
  startSessionReplay();
  trackClick();
  document.dispatchEvent(new Event(COOKIE_ACCEPTED_EVENT_NAME));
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
  if (choice == null) {
    banner.hidden = false;
  } else if (!banner.hidden) {
    applyChoice(choice);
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
