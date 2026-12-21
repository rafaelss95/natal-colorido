import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';

const HUGE_LETTERS_RATIO = 2;
const SCREEN_HEIGHT_IN_PIXELS = 740;
const TOLERANCE_IN_PIXELS = 1;
const letterSizes = [
  { name: 'normal letters', ratio: 1 },
  { name: 'letters 30% larger', ratio: 1.3 },
] as const;
const pages = [
  { address: '/', name: 'store' },
  { address: '/privacidade/', name: 'privacy page' },
  { address: GAME_PATH, name: 'game' },
] as const;
const screens = [{ width: 320 }, { width: 360 }, { width: 390 }] as const;

test.use({ reducedMotion: 'reduce' });

test.skip(({ isMobile }) => isMobile, 'the test sets each screen itself');

for (const { address, name } of pages) {
  for (const letterSize of letterSizes) {
    test(`the ${name} keeps every text in its box with ${letterSize.name}`, async ({ page }) => {
      await enlargeLetters(page, letterSize.ratio);
      for (const { width } of screens) {
        await page.setViewportSize({ height: SCREEN_HEIGHT_IN_PIXELS, width });
        await page.goto(address);
        await page.waitForFunction(() => document.fonts.status === 'loaded');
        const texts = await page.evaluate(textsOutOfTheirBox, TOLERANCE_IN_PIXELS);
        expect(texts, `at ${String(width)} pixels`).toEqual([]);
      }
    });
  }
}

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
  await page.addInitScript((lettersRatio) => {
    document.addEventListener('DOMContentLoaded', () => {
      const elements = document.querySelectorAll<HTMLElement>('body, body :not(svg, svg *)');
      const sizes = Array.from(elements, (element) => getComputedStyle(element).fontSize);
      for (const [index, element] of elements.entries()) {
        const size = `calc(${sizes[index] ?? '1rem'} * ${String(lettersRatio)})`;
        element.style.setProperty('font-size', size, 'important');
      }
    });
  }, ratio);
}

function textsOutOfTheirBox(toleranceInPixels: number): ReadonlyArray<string> {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const placedTexts: PlacedText[] = [];
  while (walker.nextNode() != null) {
    const { currentNode: node } = walker;
    let box = node.parentElement;
    while (box != null && box !== document.body) {
      const { backgroundColor, backgroundImage, display, overflowX } = getComputedStyle(box);
      const hasEdge =
        overflowX !== 'visible' ||
        backgroundImage !== 'none' ||
        !/(?:, | \/ )0\)$/u.test(backgroundColor);
      if (hasEdge && display !== 'inline') {
        break;
      }
      box = box.parentElement;
    }
    placedTexts.push({ box, node });
  }
  return placedTexts.flatMap(({ box, node }) => {
    const text = (node.textContent ?? '').trim();
    if (box == null || text.length === 0 || getComputedStyle(box).clipPath !== 'none') {
      return [];
    }
    const range = document.createRange();
    range.selectNodeContents(node);
    const letters = range.getBoundingClientRect();
    const edges = box.getBoundingClientRect();
    const isOut =
      letters.left < edges.left - toleranceInPixels ||
      letters.right > edges.right + toleranceInPixels;
    return letters.width > 0 && isOut ? [text] : [];
  });
}

type PlacedText = { box: Element | null; node: Node };
