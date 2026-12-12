import type { Locator } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

const ENTRANCE_WAIT_IN_MILLISECONDS = 8000;

test.skip(({ isMobile }) => isMobile, "touch screens have no hover");

function runningShineCount(button: Locator): Promise<number> {
  return button.evaluate(
    (element) =>
      element
        .getAnimations({ subtree: true })
        .filter(
          (animation) => animation instanceof CSSAnimation && animation.playState === "running",
        ).length,
  );
}

test("the main buy button shines on hover after its entrance shine", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("link", { name: copy.text.buyFullTitle }).first();
  await expect
    .poll(() => runningShineCount(button), { timeout: ENTRANCE_WAIT_IN_MILLISECONDS })
    .toBe(0);
  await button.hover();
  await expect.poll(() => runningShineCount(button)).toBeGreaterThan(0);
});
