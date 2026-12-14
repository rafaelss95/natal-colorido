import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { DrawingLevel, GAME_PATH, gameDrawings } from '#source/game-drawings';
import { screenAccessibilityViolations } from '#tests/browser/accessibility-steps';
import { ColorScheme } from '#tests/browser/color-scheme';
import { paintNextPart, paintWholeDrawing } from '#tests/browser/game-steps';
import { securityViolations } from '#tests/browser/security-steps';

const THUMBNAIL_SHAPE_RATIO = 1.25;
const simpleDrawingCount = gameDrawings.filter(({ level }) => level === DrawingLevel.SIMPLE).length;

test.use({ reducedMotion: 'reduce' });

test('the game page stays out of search results', async ({ page }) => {
  await page.goto(GAME_PATH);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
});

test('the drawings lists every drawing and filters by level', async ({ page }) => {
  await page.goto(GAME_PATH);
  await expect(page.getByRole('heading', { level: 1, name: copy.text.gameTitle })).toBeVisible();
  const drawings = page.locator('[data-part="game-item"]');
  await expect(drawings).toHaveCount(gameDrawings.length);
  const simpleFilter = page.getByRole('button', { name: copy.text.gameFilterSimple });
  await simpleFilter.click();
  await expect(simpleFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(drawings.locator('visible=true')).toHaveCount(simpleDrawingCount);
});

test('a drawing opens below the site header and goes back to the drawings', async ({ page }) => {
  await page.goto(GAME_PATH);
  await page.getByRole('button', { name: copy.text.drawingRubi }).click();
  await expect(page).toHaveURL(/#rubi$/u);
  await expect(page.getByRole('heading', { name: copy.text.drawingRubi })).toBeVisible();
  await expect(page.getByRole('button', { name: copy.text.themeDarkLabel })).toBeVisible();
  await page.getByRole('button', { name: copy.text.gameBackLabel }).click();
  await expect(page.getByRole('heading', { level: 1, name: copy.text.gameTitle })).toBeVisible();
});

test('the painting bar opens cookie settings without the footer', async ({ page }) => {
  await page.goto(GAME_PATH);
  await page.getByRole('button', { name: copy.text.drawingRubi }).click();
  await expect(page.getByRole('heading', { name: copy.text.drawingRubi })).toBeVisible();
  await expect(page.locator('[data-part="site-footer"]')).toBeHidden();
  const configure = page.getByRole('button', { name: copy.text.cookieConfigureLabel });
  const banner = page.getByRole('region', { name: copy.text.cookieBannerTitle });
  await expect(configure).toBeInViewport({ ratio: 1 });
  await expect(banner).toBeHidden();
  await configure.click();
  await expect(banner).toBeVisible();
  await expect(banner.getByRole('button', { name: copy.text.cookieAcceptLabel })).toBeFocused();
  await banner.getByRole('button', { name: copy.text.cookieRefuseLabel }).click();
  await expect(banner).toBeHidden();
});

test('painting every part ends with a summary and marks the drawing done', async ({ page }) => {
  await page.goto(`${GAME_PATH}#snowman`);
  await expect(page.getByRole('heading', { name: copy.text.drawingSnowman })).toBeVisible();
  await paintWholeDrawing(page);
  const doneDialog = page.getByRole('dialog', { name: copy.text.gameDoneTitle });
  await expect(doneDialog).toBeVisible();
  await expect(doneDialog.locator('[data-part="game-done-summary"]')).toHaveText(
    copy.text.gameDoneSummaryOneMinute,
  );
  await doneDialog.getByRole('button', { name: copy.text.gameDoneNext }).click();
  const snowman = page.locator('[data-part="game-item"][data-id="snowman"]');
  await expect(snowman).toHaveAttribute('data-state', 'done');
  await expect(snowman.getByText(copy.text.gameBadgeDone)).toBeVisible();
});

test('a started drawing is saved and moves to the front', async ({ page }) => {
  await page.goto(`${GAME_PATH}#village`);
  await expect(page.getByRole('heading', { name: copy.text.drawingVillage })).toBeVisible();
  await expect.poll(() => paintNextPart(page)).toBe(true);
  await page.goto(GAME_PATH);
  await page.reload();
  const village = page.locator('[data-part="game-item"][data-id="village"]');
  await expect(village).toHaveAttribute('data-state', 'going');
  await expect(village.getByText(copy.text.gameBadgeContinue)).toBeVisible();
  await expect(village).toHaveCSS('order', '0');
  await expect(village.locator('img')).toHaveAttribute('src', /^data:image\/jpeg/u);
});

test('peeking stays on until the visitor goes back to painting', async ({ page }) => {
  await page.goto(`${GAME_PATH}#rubi`);
  const peekButton = page.getByRole('button', { name: copy.text.gamePeek });
  await peekButton.click();
  const sheet = page.locator('[data-part="game-sheet"]');
  await expect(sheet).toHaveAttribute('data-peeking');
  await expect(page.getByRole('button', { name: copy.text.gamePeekBack })).toBeVisible();
  await sheet.click();
  await expect(sheet).not.toHaveAttribute('data-peeking');
});

test('restarting asks first with a title that names the action', async ({ page }) => {
  await page.goto(`${GAME_PATH}#rubi`);
  await page.getByRole('button', { exact: true, name: copy.text.gameRestart }).click();
  const dialog = page.getByRole('dialog', { name: copy.text.gameRestartTitle });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(copy.text.gameRestartText)).toBeVisible();
  await dialog.getByRole('button', { name: copy.text.gameRestartCancel }).click();
  await expect(dialog).toBeHidden();
});

test('the free mode offers every paint and an eraser', async ({ page }) => {
  await page.goto(`${GAME_PATH}#rubi`);
  await page.getByRole('button', { name: copy.text.gameModeFree }).click();
  await expect(page.getByRole('button', { name: copy.text.gameEraserLabel })).toBeVisible();
  await expect(page.getByRole('button', { name: copy.text.gamePeek })).toBeHidden();
});

test('icon buttons on the stage carry tooltips that explain a disabled button', async ({
  page,
}) => {
  await page.goto(`${GAME_PATH}#rubi`);
  await expect(page.getByRole('button', { name: copy.text.gameZoomIn })).toHaveAttribute(
    'data-tooltip',
    copy.text.gameZoomIn,
  );
  await expect(page.getByRole('button', { name: copy.text.gameZoomOut })).toHaveAttribute(
    'data-tooltip',
    copy.text.gameZoomFitHint,
  );
  await page.getByRole('button', { name: copy.text.gameZoomIn }).click();
  await expect(page.getByRole('button', { name: copy.text.gameZoomOut })).toHaveAttribute(
    'data-tooltip',
    copy.text.gameZoomOut,
  );
});

test('the drawings and a drawing pass the accessibility checks in the light theme', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: ColorScheme.LIGHT });
  await expectAccessibleGame(page);
});

test('the drawings and a drawing pass the accessibility checks in the dark theme', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: ColorScheme.DARK });
  await expectAccessibleGame(page);
});

test('the game runs within its content security policy', async ({ page }) => {
  const violations = securityViolations(page);
  await page.goto(GAME_PATH);
  await page.getByRole('button', { name: copy.text.drawingRubi }).click();
  await expect(page.getByRole('heading', { name: copy.text.drawingRubi })).toBeVisible();
  await expect.poll(() => paintNextPart(page)).toBe(true);
  expect(violations).toEqual([]);
});

async function expectAccessibleGame(page: Page): Promise<void> {
  await page.goto(GAME_PATH);
  expect(await screenAccessibilityViolations(page)).toEqual([]);
  await page.getByRole('button', { name: copy.text.drawingRubi }).click();
  await expect(page.getByRole('heading', { name: copy.text.drawingRubi })).toBeVisible();
  expect(await screenAccessibilityViolations(page)).toEqual([]);
}

test('a dialog opens with focus on itself, not on a button', async ({ page }) => {
  await page.goto(`${GAME_PATH}#rubi`);
  await page.getByRole('button', { exact: true, name: copy.text.gameRestart }).click();
  const dialog = page.getByRole('dialog', { name: copy.text.gameRestartTitle });
  await expect(dialog).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: copy.text.gameCloseLabel })).toBeFocused();
});

test('the drawing thumbnails keep their shape', async ({ page }) => {
  await page.goto(GAME_PATH);
  const thumbnail = page.locator('[data-part="game-item"] img').first();
  await expect
    .poll(() => thumbnail.evaluate((image) => image.clientHeight / image.clientWidth))
    .toBeCloseTo(THUMBNAIL_SHAPE_RATIO, 1);
});
