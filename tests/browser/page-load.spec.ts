import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { HOUSE_PATH } from '#tests/browser/game-steps';

test.use({ reducedMotion: 'reduce' });

test('the page loads without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() !== 'error') {
      return;
    }
    errors.push(message.text());
  });
  await page.goto('/');
  const question = page.getByRole('button', { name: copy.text.faqPriceQuestion });
  await question.scrollIntoViewIfNeeded();
  await expect(question).toBeInViewport();
  expect(errors).toStrictEqual([]);
});

test('a button that hides its tooltip raises no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(HOUSE_PATH);
  const back = page.getByRole('button', { name: copy.text.gameBackLabel });
  await back.focus();
  await back.click();
  await expect(back).toBeHidden();
  expect(errors).toStrictEqual([]);
});

test('every section shows even when the script files do not arrive', async ({ page }) => {
  await page.route(/\.js$/u, (route) => route.abort());
  await page.goto('/');
  const sections = await page.locator('[data-reveal]').all();
  expect(sections.length).toBeGreaterThan(0);
  for (const section of sections) {
    await section.scrollIntoViewIfNeeded();
    await expect(section).toHaveCSS('opacity', '1');
  }
});

test('the inline scripts arrive compact in the built page', async ({ request }) => {
  const response = await request.get('/');
  const pageMarkup = await response.text();
  const inlineCodes = [...pageMarkup.matchAll(/<script>(?<code>[^<]*)<\/script>/gu)].map(
    (match) => match.groups?.code ?? '',
  );
  const scriptMarkers = [
    'cookie-banner',
    'dataset.enhanced',
    'natal-colorido:theme',
    'America/Sao_Paulo',
    'data-phase-text',
  ];
  const compactedScripts = inlineCodes.filter((code) =>
    scriptMarkers.some((marker) => code.includes(marker)),
  );
  expect(compactedScripts).toHaveLength(scriptMarkers.length);
  for (const code of compactedScripts) {
    expect(code).not.toContain('\n');
  }
});
