import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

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
  expect(errors).toEqual([]);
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
