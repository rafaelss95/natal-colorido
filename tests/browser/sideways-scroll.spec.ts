import { expect, test } from '@playwright/test';

const screens = [
  { height: 800, width: 320 },
  { height: 800, width: 360 },
  { height: 800, width: 390 },
  { height: 800, width: 430 },
  { height: 800, width: 600 },
  { height: 800, width: 768 },
  { height: 800, width: 820 },
  { height: 800, width: 1024 },
  { height: 800, width: 1252 },
  { height: 800, width: 1386 },
  { height: 800, width: 1440 },
  { height: 800, width: 1920 },
] as const;

test.skip(({ isMobile }) => isMobile, 'the test sets each width itself');

test('the store never scrolls sideways', async ({ page }) => {
  await page.goto('/');
  const scroller = page.locator('[data-part="scroll-root"]');
  for (const { height, width } of screens) {
    await page.setViewportSize({ height, width });
    const extraWidth = await scroller.evaluate(
      ({ clientWidth, scrollWidth }) => scrollWidth - clientWidth,
    );
    expect(extraWidth, `at ${String(width)} pixels`).toBe(0);
  }
});
