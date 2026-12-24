import type { Page } from '@playwright/test';
import type { CookieChoice } from '#source/cookie-consent';
import { COOKIE_CHOICE_STORAGE_KEY } from '#source/cookie-consent';

export async function saveCookieChoice(page: Page, choice: CookieChoice): Promise<void> {
  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, value);
    },
    [COOKIE_CHOICE_STORAGE_KEY, choice] as const,
  );
}
