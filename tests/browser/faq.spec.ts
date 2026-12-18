import { expect, test } from '@playwright/test';
import { copy, faqPayment, faqPriceUntil } from '#source/copy';
import { ebook } from '#source/ebook';
import { OFFER_LAST_DAY_NUMBER } from '#source/offer-calendar';
import { offerPriceText, regularPriceText } from '#source/price-texts';

test.use({ reducedMotion: 'reduce' });

test('one question opens at a time', async ({ page }) => {
  await page.goto('/');
  const price = page.getByRole('button', { name: copy.text.faqPriceQuestion });
  const delivery = page.getByRole('button', { name: copy.text.faqPrintQuestion });
  await price.click();
  await expect(price).toHaveAttribute('aria-expanded', 'true');
  await delivery.click();
  await expect(delivery).toHaveAttribute('aria-expanded', 'true');
  await expect(price).toHaveAttribute('aria-expanded', 'false');
});

test('the price answer states each price once', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.faqPriceQuestion }).click();
  const answer = page.getByRole('region', { name: copy.text.faqPriceQuestion });
  const expectedAnswer = `${offerPriceText} ${faqPriceUntil(OFFER_LAST_DAY_NUMBER)} ${regularPriceText}${faqPayment(ebook.paymentMethods)}${copy.text.faqPaymentTiming}`;
  await expect(answer).toHaveText(expectedAnswer);
});
