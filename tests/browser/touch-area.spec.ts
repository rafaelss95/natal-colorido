import { expect, test } from '@playwright/test';
import { GAME_PATH } from '#source/game-drawings';
import { pageName } from '#tests/browser/page-names';

const MINIMUM_TOUCH_AREA_IN_PIXELS = 44;
const PHONE_WIDTH_LIMIT_IN_PIXELS = 640;

test.skip(
  ({ viewport }) => (viewport?.width ?? 0) >= PHONE_WIDTH_LIMIT_IN_PIXELS,
  'only phones need the larger touch areas',
);

function shortControls(
  controls: ReadonlyArray<Element>,
  minimumInPixels: number,
): ReadonlyArray<string> {
  const half = 0.5;
  const reach = (control: Element, left: number, top: number, step: number): number => {
    let pointCount = 0;
    while (pointCount < minimumInPixels) {
      const hit = document.elementFromPoint(left, top + step * pointCount);
      if (hit == null || !control.contains(hit)) {
        break;
      }
      pointCount += 1;
    }
    return pointCount;
  };
  const names: string[] = [];
  for (const control of controls) {
    if (!control.checkVisibility({ opacityProperty: true, visibilityProperty: true })) {
      continue;
    }
    control.scrollIntoView({ behavior: 'instant', block: 'center' });
    const box = control.getBoundingClientRect();
    const left = Math.floor(box.left + box.width * half);
    const top = Math.floor(box.top + box.height * half);
    const height = reach(control, left, top, 1) + reach(control, left, top, -1) - 1;
    if (height <= 0 || height >= minimumInPixels - 1) {
      continue;
    }
    names.push(`${control.textContent?.trim() ?? ''} answers on ${String(height)} px`);
  }
  return names;
}

for (const path of ['/', '/privacidade/', GAME_PATH]) {
  test(`every link and button of the ${pageName(path)} answers a finger on 44 px from top to bottom`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await expect(page.locator('[data-part="cookie-banner"]')).toBeVisible();
    await page.waitForFunction(() => document.fonts.status === 'loaded');
    await expect
      .poll(() =>
        page
          .locator('a[href], button, summary')
          .evaluateAll(shortControls, MINIMUM_TOUCH_AREA_IN_PIXELS),
      )
      .toStrictEqual([]);
  });
}
