import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const phoneScreens = [
  { height: 640, width: 360 },
  { height: 664, width: 390 },
] as const;

test.skip(({ isMobile }) => isMobile, 'the test sets each screen itself');

for (const { height, width } of phoneScreens) {
  test(`the closing steps keep the room of their card at ${String(width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize({ height, width });
    await page.goto('/');
    const steps = page.getByRole('list', { name: copy.text.finalFlowLabel });
    const card = await page.locator('[data-part="final-card"]').boundingBox();
    const box = await steps.boundingBox();
    if (card == null || box == null) {
      throw new Error('Missing the closing card');
    }
    const roomBefore = box.x - card.x;
    const roomAfter = card.x + card.width - (box.x + box.width);
    expect(Math.round(roomAfter)).toBeGreaterThanOrEqual(Math.round(roomBefore));
    const heights = await steps
      .getByRole('listitem')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height));
    expect(new Set(heights).size, 'every step on one line').toBe(1);
  });
}
