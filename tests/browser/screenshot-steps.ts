import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export async function waitForPageAssets(page: Page): Promise<void> {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.fonts.status === 'loaded' &&
          [...document.images].every((image) => {
            const { bottom, top } = image.getBoundingClientRect();
            const isOnScreen = bottom > 0 && top < window.innerHeight;
            return !isOnScreen || !image.checkVisibility() || image.complete;
          }),
      ),
    )
    .toBe(true);
}
