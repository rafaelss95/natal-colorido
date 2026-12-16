export const COOKIE_ACCEPTED_EVENT_NAME = 'natal-colorido:cookies-accepted';
export const COOKIE_CHOICE_STORAGE_KEY = 'natal-colorido:cookie-choice';

export enum CookieChoice {
  ACCEPTED = 'accepted',
  REFUSED = 'refused',
}

export function cookieBannerScript(): string {
  const acceptedChoice = JSON.stringify(CookieChoice.ACCEPTED);
  const refusedChoice = JSON.stringify(CookieChoice.REFUSED);
  const storageKey = JSON.stringify(COOKIE_CHOICE_STORAGE_KEY);
  return `(() => {
  const banner = document.querySelector('[data-part="cookie-banner"]');
  if (banner == null) return;
  let choice = null;
  try { choice = localStorage.getItem(${storageKey}); } catch { choice = null; }
  banner.hidden = choice === ${acceptedChoice} || choice === ${refusedChoice};
})();`;
}

export function cookieChoiceFrom(value: string | null): CookieChoice | null {
  if (value === CookieChoice.ACCEPTED || value === CookieChoice.REFUSED) {
    return value;
  }
  return null;
}

export function isCookieChoiceAccepted(choice: CookieChoice | null): boolean {
  return choice === CookieChoice.ACCEPTED;
}
