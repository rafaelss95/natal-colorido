import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { requiredBox } from '#tests/browser/boxes';

const EDGE_DISTANCE_IN_PIXELS = 1;
const HALF_RATIO = 0.5;
const RISE_IN_PIXELS = 2;
const SINK_IN_PIXELS = 3;
const controls = [
  { name: copy.text.buyShortTitle, role: 'link' },
  { name: copy.text.themeDarkLabel, role: 'button' },
] as const;
const thumbnailCases = [
  { isSelected: 'false', transform: 'matrix(1, 0, 0, 1, 0, -2)' },
  { isSelected: 'true', transform: 'none' },
] as const;

test.skip(({ isMobile }) => isMobile, 'a touch screen has no hover');

async function expectTop(control: Locator, top: number): Promise<void> {
  await expect.poll(() => topOf(control)).toBeCloseTo(top);
}

async function topOf(control: Locator): Promise<number> {
  const { y: top } = await requiredBox(control, 'control');
  return top;
}

for (const { name, role } of controls) {
  test(`the ${role} "${name}" rises on hover and sinks when pressed`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const control = page.locator('header').getByRole(role, { name });
    const restingTop = await topOf(control);
    await control.hover();
    await expectTop(control, restingTop - RISE_IN_PIXELS);
    await page.mouse.down();
    await expectTop(control, restingTop + SINK_IN_PIXELS);
    await page.mouse.move(0, 0);
    await page.mouse.up();
    await expectTop(control, restingTop);
  });

  test(`the ${role} "${name}" stays still with reduced motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const control = page.locator('header').getByRole(role, { name });
    const restingTop = await topOf(control);
    await control.hover();
    expect(await topOf(control)).toBe(restingTop);
    await page.mouse.down();
    expect(await topOf(control)).toBe(restingTop);
    await page.mouse.move(0, 0);
    await page.mouse.up();
  });
}

test('a thumbnail of the book rises on hover, and the selected one stays in place', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  for (const { isSelected, transform } of thumbnailCases) {
    const thumbnail = page.locator(`[data-part="offer-thumb"][aria-pressed="${isSelected}"]`);
    await thumbnail.first().hover();
    await expect(thumbnail.first()).toHaveCSS('transform', transform);
  }
});

test('a thumbnail of the book stays raised under a pointer on its bottom edge', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const [{ isSelected, transform }] = thumbnailCases;
  const thumbnails = page.locator(`[data-part="offer-thumb"][aria-pressed="${isSelected}"]`);
  const thumbnail = thumbnails.first();
  await thumbnail.hover();
  await expect(thumbnail).toHaveCSS('transform', transform);
  await thumbnails.last().hover();
  await expect(thumbnail).toHaveCSS('transform', 'none');
  const { height, width, x: left, y: top } = await requiredBox(thumbnail, 'thumbnail');
  const edgeLeft = left + width * HALF_RATIO;
  const edgeTop = top + height - EDGE_DISTANCE_IN_PIXELS;
  await page.mouse.move(edgeLeft, edgeTop);
  await expect(thumbnail).toHaveCSS('transform', transform);
  const isUnderPointer = await page.evaluate(
    ([pointerLeft = 0, pointerTop = 0]) => {
      const raised = document.querySelector('[data-part="offer-thumb"][aria-pressed="false"]');
      return raised?.contains(document.elementFromPoint(pointerLeft, pointerTop)) ?? false;
    },
    [edgeLeft, edgeTop],
  );
  expect(isUnderPointer).toBe(true);
});
