import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { samplePages } from '#source/ebook';
import { GAME_PATH } from '#source/game-drawings';

const cardProperties = [
  'background-color',
  'border-radius',
  'border-top-color',
  'border-top-width',
  'box-shadow',
  'padding-top',
] as const;
const captionProperties = ['color', 'font-size', 'font-weight', 'text-align'] as const;

test.use({ reducedMotion: 'reduce' });

test('a drawing card looks the same on the store and in the game', async ({ page }) => {
  await page.goto('/');
  const storeCard = page.locator('[data-part="sample-card"] > :not(script)').first();
  const [firstSample] = samplePages;
  const storeCaption = storeCard
    .getByText(firstSample.title, { exact: true })
    .locator('visible=true');
  const cardLook = await computedStyles(storeCard, cardProperties);
  const captionLook = await computedStyles(storeCaption, captionProperties);
  await page.goto(GAME_PATH);
  const gameCard = page.getByRole('button', { name: copy.text.drawingRubi });
  const gameCaption = gameCard.getByText(copy.text.drawingRubi, { exact: true });
  for (const property of cardProperties) {
    await expect(gameCard).toHaveCSS(property, cardLook[property] ?? '');
  }
  for (const property of captionProperties) {
    await expect(gameCaption).toHaveCSS(property, captionLook[property] ?? '');
  }
});

test('a hovered drawing card in the game keeps the store look without a colored border', async ({
  page,
}) => {
  await page.goto('/');
  const storeCard = page.locator('[data-part="sample-card"] > :not(script)').first();
  await storeCard.hover();
  const hoveredShadow = await settledStyle(storeCard, 'box-shadow');
  const hoveredLook = await computedStyles(storeCard, cardProperties);
  await page.goto(GAME_PATH);
  const gameCard = page.getByRole('button', { name: copy.text.drawingRubi });
  await gameCard.hover();
  await expect(gameCard).toHaveCSS('box-shadow', hoveredShadow);
  await expect(gameCard).toHaveCSS('border-top-color', hoveredLook['border-top-color'] ?? '');
  await expect(gameCard).toHaveCSS('border-top-width', hoveredLook['border-top-width'] ?? '');
});

function computedStyles(
  element: Locator,
  properties: ReadonlyArray<string>,
): Promise<Readonly<Record<string, string>>> {
  return element.evaluate(
    (node, names) =>
      Object.fromEntries(
        names.map((name) => [name, getComputedStyle(node).getPropertyValue(name)]),
      ),
    properties,
  );
}

async function settledStyle(element: Locator, property: string): Promise<string> {
  let previous = '';
  await expect
    .poll(async () => {
      const current = await element.evaluate(
        (node, name) => getComputedStyle(node).getPropertyValue(name),
        property,
      );
      const isSettled = current === previous;
      previous = current;
      return isSettled;
    })
    .toBe(true);
  return previous;
}
