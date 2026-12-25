import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { copy } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';
import { labelCenters, paintNextPart } from '#tests/browser/game-steps';

const CHANNEL_COUNT = 3;
const OLD_PICTURE = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const PROGRESS_STORAGE_KEY = 'natal-colorido:jogo';
const RED_MINIMUM = 100;
const RED_SHARE_NUMBER = 2;

test('the card of a started drawing shows the last color', async ({ page }) => {
  const picture = await paintSnowmanRed(page);
  await expect.poll(() => redPixelCount(picture)).toBeGreaterThan(0);
});

test('a card with an old picture gets a new one after its drawing opens', async ({ page }) => {
  const picture = await paintSnowmanRed(page);
  await page.addInitScript(
    ([storageKey, oldPicture]) => {
      const book = localStorage.getItem(storageKey) ?? '';
      localStorage.setItem(storageKey, book.replace(/data:image[^"]+/u, oldPicture));
    },
    [PROGRESS_STORAGE_KEY, OLD_PICTURE] as const,
  );
  await page.goto(GAME_PATH);
  await expect(picture).toHaveAttribute('src', OLD_PICTURE);
  await drawingItem(page, 'snowman').getByRole('button').click();
  await expect(page.locator('[data-part="game-painting"]')).toHaveAttribute('data-ready');
  await page.getByRole('button', { name: copy.text.gameBackLabel }).click();
  await expect.poll(() => redPixelCount(picture)).toBeGreaterThan(0);
});

test('a drawing that arrives late does not replace the one on the screen', async ({ page }) => {
  await page.goto(GAME_PATH);
  const mapPath = await drawingItem(page, 'teddy').getAttribute('data-map');
  const { promise: heldMap, resolve: releaseMap } = Promise.withResolvers<void>();
  await page.route(
    (url) => url.pathname === mapPath,
    async (route) => {
      await heldMap;
      await route.continue();
    },
  );
  await drawingItem(page, 'teddy').getByRole('button').click();
  await page.getByRole('button', { name: copy.text.gameBackLabel }).click();
  await drawingItem(page, 'snowman').getByRole('button').click();
  await expect(page.locator('[data-part="game-painting"]')).toHaveAttribute('data-ready');
  const mapArrival = page.waitForEvent('requestfinished', (request) =>
    request.url().endsWith(mapPath ?? ''),
  );
  releaseMap();
  await mapArrival;
  await expect.poll(() => paintNextPart(page)).toBe(true);
  await page.getByRole('button', { name: copy.text.gameBackLabel }).click();
  await expect(drawingItem(page, 'snowman')).toHaveAttribute('data-state', 'going');
  await expect(drawingItem(page, 'teddy')).toHaveAttribute('data-state', 'new');
});

function drawingItem(page: Page, id: string): Locator {
  return page.locator(`[data-part="game-item"][data-id="${id}"]`);
}

async function paintSnowmanRed(page: Page): Promise<Locator> {
  await page.goto(`${GAME_PATH}#snowman`);
  await expect(page.getByRole('heading', { name: copy.text.drawingSnowman })).toBeVisible();
  await page.locator('[data-part="game-mode"][data-mode="free"]').click();
  await page.getByRole('button', { exact: true, name: copy.text.colorRed }).click();
  const [center] = await labelCenters(page);
  await page.mouse.click(center?.left ?? 0, center?.top ?? 0);
  await page.getByRole('button', { name: copy.text.gameBackLabel }).click();
  return drawingItem(page, 'snowman').locator('img');
}

async function redPixelCount(picture: Locator): Promise<number> {
  const address = await picture.evaluate(({ complete, currentSrc }: HTMLImageElement) =>
    complete ? currentSrc : '',
  );
  const [, encoded] = address.split('base64,');
  if (encoded == null) {
    return 0;
  }
  const pixels = await sharp(Buffer.from(encoded, 'base64')).removeAlpha().raw().toBuffer();
  let count = 0;
  for (let offset = 0; offset < pixels.length; offset += CHANNEL_COUNT) {
    const [red = 0, green = 0, blue = 0] = pixels.subarray(offset);
    count += Number(red > RED_SHARE_NUMBER * Math.max(green, blue) && red > RED_MINIMUM);
  }
  return count;
}
