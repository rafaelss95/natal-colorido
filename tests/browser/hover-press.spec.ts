import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const RISE_IN_PIXELS = 2;
const SINK_IN_PIXELS = 3;
const controls = [
  { name: copy.text.buyShortTitle, role: 'link' },
  { name: copy.text.themeDarkLabel, role: 'button' },
] as const;

test.skip(({ isMobile }) => isMobile, 'a touch screen has no hover');

async function expectTop(control: Locator, top: number): Promise<void> {
  await expect.poll(() => topOf(control)).toBeCloseTo(top);
}

async function topOf(control: Locator): Promise<number> {
  const box = await control.boundingBox();
  if (box == null) {
    throw new Error('Missing the control');
  }
  return box.y;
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
