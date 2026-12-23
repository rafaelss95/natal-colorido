import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { pricePhaseOn } from '#source/offer-calendar';
import { phaseTexts } from '#source/price-texts';

const ABOVE_PAGE_TOP_IN_PIXELS = -10;
const PAGE_MIDDLE_IN_PIXELS = 400;
export const SETTLED_VISIT_IN_MILLISECONDS = 6000;
export const EXIT_OFFER_TITLE = phaseTexts.exitOfferTitle[pricePhaseOn(new Date())];

export async function leaveThroughTop(page: Page): Promise<void> {
  await page.mouse.move(PAGE_MIDDLE_IN_PIXELS, PAGE_MIDDLE_IN_PIXELS);
  await page.mouse.move(PAGE_MIDDLE_IN_PIXELS, ABOVE_PAGE_TOP_IN_PIXELS);
}

export async function settleVisit(page: Page): Promise<void> {
  await page.clock.fastForward(SETTLED_VISIT_IN_MILLISECONDS);
  await expect(page.locator('[data-part="exit-offer"][data-ready]')).toBeAttached();
}

export async function openPage(page: Page): Promise<void> {
  await page.clock.install();
  await page.goto('/');
}
