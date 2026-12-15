import type { Page, Request } from '@playwright/test';
import { expect } from '@playwright/test';

export async function gotoAndSettle(page: Page, path: string): Promise<void> {
  const pending = new Set<Request>();
  page.on('request', (request) => pending.add(request));
  page.on('requestfailed', (request) => pending.delete(request));
  page.on('requestfinished', (request) => pending.delete(request));
  await page.goto(path);
  await expect.poll(() => pending.size).toBe(0);
}
