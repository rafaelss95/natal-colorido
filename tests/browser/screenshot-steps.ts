import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import type { ColorScheme } from '#tests/browser/color-scheme';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';

const SCREENSHOT_DAY = new Date('2026-12-15T12:00:00-03:00');
const SCREENSHOT_DAY_START = new Date('2026-12-15T11:59:59-03:00');
const SECTION_NAME_PATTERN = /^[a-z]+(?:-[a-z]+)*$/u;

async function settleAnimations(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .flatMap((animation) =>
          animation.effect?.getComputedTiming().endTime === Number.POSITIVE_INFINITY
            ? []
            : [animation.finished.catch(() => null)],
        ),
    ),
  );
  await page.evaluate(() => {
    for (const animation of document.getAnimations()) {
      const { effect, playState } = animation;
      if (
        playState !== 'finished' ||
        !(effect instanceof KeyframeEffect) ||
        effect.pseudoElement != null ||
        effect.target?.checkVisibility() !== true
      ) {
        continue;
      }
      animation.commitStyles();
      animation.cancel();
    }
  });
}

async function waitForPageAssets(page: Page): Promise<void> {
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
  await settleAnimations(page);
  await page.evaluate(() => {
    const decodes: Promise<unknown>[] = [];
    for (const image of document.images) {
      if (!image.complete || image.getBoundingClientRect().height === 0) {
        continue;
      }
      decodes.push(image.decode().catch(() => null));
    }
    return Promise.all(decodes);
  });
}

export async function compareGame(
  page: Page,
  colorScheme: ColorScheme,
  suffix = '',
): Promise<void> {
  await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
  await page.goto(GAME_PATH);
  await waitForPageAssets(page);
  await expect(page).toHaveScreenshot(`game-${colorScheme}-drawings${suffix}.png`);
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await page.getByRole('button', { name: copy.text.drawingRubi }).click();
  await expect(page.getByText(copy.text.gameLoading)).toBeHidden();
  await waitForPageAssets(page);
  await expect(page).toHaveScreenshot(`game-${colorScheme}-drawing${suffix}.png`);
}

export async function compareSections(
  page: Page,
  colorScheme: ColorScheme,
  suffix = '',
): Promise<void> {
  await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
  await page.clock.install({ time: SCREENSHOT_DAY_START });
  await page.clock.pauseAt(SCREENSHOT_DAY);
  await page.goto('/');
  const sections = page.locator('main > section');
  const sectionCount = await sections.count();
  for (let index = 0; index < sectionCount; index += 1) {
    const section = sections.nth(index);
    const name = String(await section.getAttribute('data-part'));
    expect(name).toMatch(SECTION_NAME_PATTERN);
    await section.evaluate((element) => {
      element.scrollIntoView({ behavior: 'instant', block: 'start' });
      const scrollRoot = element.closest('[data-part="scroll-root"]');
      if (scrollRoot != null) {
        scrollRoot.scrollTop = Math.round(scrollRoot.scrollTop);
      }
    });
    await waitForPageAssets(page);
    await expect(page).toHaveScreenshot(`${colorScheme}-${name}${suffix}.png`);
  }
}
