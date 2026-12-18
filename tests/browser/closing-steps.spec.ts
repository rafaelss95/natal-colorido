import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const phoneScreens = [
  { height: 640, width: 360 },
  { height: 664, width: 390 },
] as const;

test.skip(({ isMobile }) => isMobile, 'the test sets each screen itself');

for (const { height, width } of phoneScreens) {
  test(`the closing steps fit their card at ${String(width)} pixels`, async ({ page }) => {
    await page.setViewportSize({ height, width });
    await page.goto('/');
    const steps = await page.getByRole('list', { name: copy.text.finalFlowLabel }).boundingBox();
    const title = await page.getByRole('heading', { name: copy.text.finalTitle }).boundingBox();
    if (steps == null || title == null) {
      throw new Error('Missing the closing section');
    }
    expect(steps.x).toBe(title.x);
    expect(steps.width).toBeLessThanOrEqual(title.width);
  });
}
