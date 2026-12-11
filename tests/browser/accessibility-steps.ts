import type { Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { expect } from "@playwright/test";

export async function accessibilityViolations(page: Page): Promise<ReadonlyArray<string>> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.map(
    ({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(" ")).join(", ")}`,
  );
}

export async function revealWholePage(page: Page): Promise<void> {
  const sections = page.locator("main > section");
  const sectionCount = await sections.count();
  for (let index = 0; index < sectionCount; index += 1) {
    await sections.nth(index).scrollIntoViewIfNeeded();
  }
  await expect
    .poll(() =>
      page.evaluate(() =>
        document
          .getAnimations()
          .some(
            (animation) => animation instanceof CSSTransition && animation.playState === "running",
          ),
      ),
    )
    .toBe(false);
}
