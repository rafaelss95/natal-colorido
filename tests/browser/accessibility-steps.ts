import type { Locator, Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { expect } from '@playwright/test';

const HALF_RATIO = 0.5;
const MAXIMUM_SCREEN_COUNT = 60;
const SCREEN_STEP_RATIO = 0.8;
const accessibilityTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] as const;
const CONTRAST_RULE = 'color-contrast';
const EVERY_SECOND_DIGIT_SELECTOR = '[data-unit="seconds"]';

export async function accessibilityViolations(page: Page): Promise<ReadonlyArray<string>> {
  const problems = new Set<string>();
  await visitEveryScreen(page, async () => {
    const { violations } = await new AxeBuilder({ page })
      .withRules([CONTRAST_RULE])
      .exclude(EVERY_SECOND_DIGIT_SELECTOR)
      .analyze();
    for (const { id, nodes } of violations) {
      for (const { target } of nodes) {
        problems.add(`${id}: ${target.join(' ')}`);
      }
    }
  });
  const { violations } = await new AxeBuilder({ page })
    .withTags([...accessibilityTags])
    .disableRules([CONTRAST_RULE])
    .analyze();
  for (const { id, nodes } of violations) {
    problems.add(`${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`);
  }
  return [...problems];
}

export async function screenAccessibilityViolations(page: Page): Promise<ReadonlyArray<string>> {
  await waitForTransitions(page);
  const { violations } = await new AxeBuilder({ page }).withTags([...accessibilityTags]).analyze();
  return violations.flatMap(({ id, nodes }) =>
    nodes.map(({ target }) => `${id}: ${target.join(' ')}`),
  );
}

async function visitEveryScreen(page: Page, visit: () => Promise<void>): Promise<void> {
  const viewport = page.viewportSize();
  if (viewport == null) {
    return;
  }
  await page.mouse.move(viewport.width * HALF_RATIO, viewport.height * HALF_RATIO);
  const footer = page.getByRole('contentinfo');
  let previousFooterTop = Number.NaN;
  for (let screen = 0; screen < MAXIMUM_SCREEN_COUNT; screen += 1) {
    await waitForTransitions(page);
    await visit();
    const footerBox = await footer.boundingBox();
    const footerTop = footerBox?.y ?? 0;
    if (footerTop === previousFooterTop) {
      return;
    }
    previousFooterTop = footerTop;
    await page.mouse.wheel(0, viewport.height * SCREEN_STEP_RATIO);
    await waitForStillFooter(footer);
  }
}

async function waitForTransitions(page: Page): Promise<void> {
  await expect
    .poll(() =>
      page.evaluate(() =>
        document
          .getAnimations()
          .some(
            (animation) =>
              animation.playState === 'running' &&
              animation.effect?.getTiming().iterations !== Number.POSITIVE_INFINITY,
          ),
      ),
    )
    .toBe(false);
}

async function waitForStillFooter(footer: Locator): Promise<void> {
  let previousTop = Number.NaN;
  await expect
    .poll(async () => {
      const box = await footer.boundingBox();
      const top = box?.y ?? 0;
      const isStill = top === previousTop;
      previousTop = top;
      return isStill;
    })
    .toBe(true);
}
