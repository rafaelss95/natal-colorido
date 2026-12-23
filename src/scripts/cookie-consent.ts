import { trackClick } from '#scripts/ad-reference';
import { savedText, saveText } from '#scripts/browser-storage';
import { isHidden, requiredElement } from '#scripts/elements';
import { startSessionReplay } from '#scripts/session-replay';
import { onShortcut } from '#scripts/shortcuts';
import {
  CookieChoice,
  cookieChoiceFrom,
  COOKIE_CHOICE_STORAGE_KEY,
  COOKIE_REFUSED_EVENT_NAME,
} from '#source/cookie-consent';
import { Shortcut } from '#source/typed-shortcut';

const acceptButton = requiredElement('[data-part="cookie-accept"]', HTMLButtonElement);
const banner = requiredElement('[data-part="cookie-banner"]', HTMLElement);
const refuseButton = requiredElement('[data-part="cookie-refuse"]', HTMLButtonElement);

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
  return cookieChoiceFrom(savedText(COOKIE_CHOICE_STORAGE_KEY));
}

acceptButton.addEventListener('click', () => {
  saveText(COOKIE_CHOICE_STORAGE_KEY, CookieChoice.ACCEPTED);
  applyChoice(CookieChoice.ACCEPTED);
});
refuseButton.addEventListener('click', () => {
  saveText(COOKIE_CHOICE_STORAGE_KEY, CookieChoice.REFUSED);
  applyChoice(CookieChoice.REFUSED);
});

function syncChoice(): void {
  const choice = readChoice();
  if (choice == null) {
    banner.hidden = false;
  } else if (!isHidden(banner) || choice === CookieChoice.REFUSED) {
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
const SAVED_CHOICE = readChoice();
if (SAVED_CHOICE != null) {
  applyChoice(SAVED_CHOICE);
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
