import { requiredElement } from '#scripts/elements';
import { startSessionReplay } from '#scripts/session-replay';
import {
  CookieChoice,
  cookieAcceptedEventName,
  cookieChoiceFrom,
  cookieChoiceStorageKey,
  isCookieChoiceAccepted,
} from '#source/cookie-consent';

const acceptButton = requiredElement<HTMLButtonElement>('[data-part="cookie-accept"]');
const banner = requiredElement<HTMLElement>('[data-part="cookie-banner"]');
const configureButtons = document.querySelectorAll<HTMLButtonElement>(
  '[data-part="cookie-settings"]',
);
const refuseButton = requiredElement<HTMLButtonElement>('[data-part="cookie-refuse"]');

function applyChoice(choice: CookieChoice): void {
  banner.hidden = true;
  if (!isCookieChoiceAccepted(choice)) {
    return;
  }
  startSessionReplay();
  document.dispatchEvent(new Event(cookieAcceptedEventName));
}

function readChoice(): CookieChoice | null {
  try {
    return cookieChoiceFrom(localStorage.getItem(cookieChoiceStorageKey));
  } catch {
    return null;
  }
}

function saveChoice(choice: CookieChoice): boolean {
  try {
    localStorage.setItem(cookieChoiceStorageKey, choice);
    return true;
  } catch {
    return false;
  }
}

acceptButton.addEventListener('click', () => {
  saveChoice(CookieChoice.ACCEPTED);
  applyChoice(CookieChoice.ACCEPTED);
});
for (const configureButton of configureButtons) {
  configureButton.addEventListener('click', () => {
    banner.hidden = false;
    acceptButton.focus();
  });
}
refuseButton.addEventListener('click', () => {
  saveChoice(CookieChoice.REFUSED);
  applyChoice(CookieChoice.REFUSED);
});
const savedChoice = readChoice();
if (isCookieChoiceAccepted(savedChoice)) {
  startSessionReplay();
}
