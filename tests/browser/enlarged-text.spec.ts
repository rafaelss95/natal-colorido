import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const HUGE_LETTERS_RATIO = 2;
const SCREEN_HEIGHT_IN_PIXELS = 740;

test.use({ reducedMotion: 'reduce' });

test.skip(({ isMobile }) => isMobile, 'the test sets each screen itself');

test('the open menu and its backdrop follow the header as it grows, and the price stays on the screen, with letters twice as large', async ({
  page,
}) => {
  await enlargeLetters(page, HUGE_LETTERS_RATIO);
  await page.setViewportSize({ height: SCREEN_HEIGHT_IN_PIXELS, width: 700 });
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  const header = page.locator('header');
  const bar = page.locator('[data-part="mobile-bar"]');
  await expect(header.getByRole('link').first()).toBeInViewport({ ratio: 1 });
  await expect(header.getByRole('button', { name: copy.text.menuButtonLabel })).toBeInViewport({
    ratio: 1,
  });
  await header.getByRole('button', { name: copy.text.menuButtonLabel }).click();
  const menu = page.locator('[data-part="mobile-menu"]');
  const menuBox = await menu.boundingBox();
  const headerBox = await header.boundingBox();
  const backdropTop = await menu.evaluate(menuBackdropTop);
  expect(menuBox?.y).toBe(headerBox?.height);
  expect(backdropTop).toBe(`${String(headerBox?.height)}px`);
  await page.setViewportSize({ height: SCREEN_HEIGHT_IN_PIXELS, width: 360 });
  await expect(async () => {
    const grownHeaderBox = await header.boundingBox();
    const movedMenuBox = await menu.boundingBox();
    const movedBackdropTop = await menu.evaluate(menuBackdropTop);
    expect(grownHeaderBox?.height).toBeGreaterThan(headerBox?.height ?? 0);
    expect(movedMenuBox?.y, 'the menu follows the header').toBe(grownHeaderBox?.height);
    expect(movedBackdropTop, 'the backdrop follows the header').toBe(
      `${String(grownHeaderBox?.height)}px`,
    );
  }).toPass();
  await page.keyboard.press('Escape');
  await expect(bar).toBeInViewport({ ratio: 1 });
  const hasRoom = await bar.evaluate(({ clientWidth, scrollWidth }) => scrollWidth <= clientWidth);
  expect(hasRoom, 'the price fits the bar').toBe(true);
});

function menuBackdropTop(menu: HTMLElement): string {
  return getComputedStyle(menu, '::backdrop').top;
}

async function enlargeLetters(page: Page, ratio: number): Promise<void> {
  await page.addInitScript(
    (lettersRatio) =>
      document.addEventListener('DOMContentLoaded', () => {
        const elements = [document.body];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT, (node) =>
          node instanceof HTMLElement ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
        );
        while (walker.nextNode() != null) {
          if (!(walker.currentNode instanceof HTMLElement)) {
            continue;
          }
          elements.push(walker.currentNode);
        }
        const sizes = Array.from(elements, (element) => getComputedStyle(element).fontSize);
        for (const [index, element] of elements.entries()) {
          const size = `calc(${sizes[index] ?? '1rem'} * ${String(lettersRatio)})`;
          element.style.setProperty('font-size', size, 'important');
        }
      }),
    ratio,
  );
}
