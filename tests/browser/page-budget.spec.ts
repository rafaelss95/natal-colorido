import type { Response } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { gotoAndSettle } from '#tests/browser/network-steps';

const BYTES_PER_KILOBYTE = 1024;
const MAXIMUM_REQUEST_COUNT = 36;
const kilobyteBudgets = {
  document: 24,
  font: 110,
  image: 400,
  script: 15,
  stylesheet: 24,
  total: 550,
} as const;

test('the first load stays within its request and byte budget on one origin', async ({ page }) => {
  const responses: Response[] = [];
  page.on('response', (response) => responses.push(response));
  await gotoAndSettle(page, '/');
  const byteCounts = new Map<string, number>();
  for (const response of responses) {
    const { responseBodySize } = await response.request().sizes();
    const kind = response.request().resourceType();
    byteCounts.set(kind, (byteCounts.get(kind) ?? 0) + responseBodySize);
    byteCounts.set('total', (byteCounts.get('total') ?? 0) + responseBodySize);
  }
  const pageOrigin = new URL(page.url()).origin;
  expect(responses.length).toBeLessThanOrEqual(MAXIMUM_REQUEST_COUNT);
  expect(responses.filter((response) => new URL(response.url()).origin !== pageOrigin)).toEqual([]);
  for (const [kind, kilobyteBudget] of Object.entries(kilobyteBudgets)) {
    expect(byteCounts.get(kind) ?? 0, kind).toBeLessThanOrEqual(
      kilobyteBudget * BYTES_PER_KILOBYTE,
    );
  }
});
