import { expect, test } from '@playwright/test';
import { copy, faqPayment, faqPriceUntil } from '#source/copy';
import { ebook } from '#source/ebook';
import { OFFER_LAST_DAY_NUMBER } from '#source/offer-calendar';
import { OFFER_PRICE_TEXT, REGULAR_PRICE_TEXT } from '#source/price-texts';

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
  const expectedAnswer = `${OFFER_PRICE_TEXT} ${faqPriceUntil(OFFER_LAST_DAY_NUMBER)} ${REGULAR_PRICE_TEXT}${faqPayment(ebook.paymentMethods)}${copy.text.faqPaymentTiming}`;
  await expect(answer).toHaveText(expectedAnswer);
});

test('the e-mail address breaks only after the at sign on a narrow phone', async ({ page }) => {
  await page.setViewportSize({ height: 640, width: 320 });
  await page.goto('/');
  await page.getByRole('button', { name: copy.text.faqGuaranteeQuestion }).click();
  const answer = page.getByRole('region', { name: copy.text.faqGuaranteeQuestion });
  const address = answer.getByRole('link', { name: ebook.supportEmail });
  await expect(address).toBeVisible();
  const heightsInPixels = await address.evaluate((link) =>
    [...link.childNodes].flatMap((node) => {
      if (node.nodeType !== Node.TEXT_NODE) {
        return [];
      }
      const range = document.createRange();
      range.selectNodeContents(node);
      return [range.getBoundingClientRect().height];
    }),
  );
  const [mailboxHeight, domainHeight] = heightsInPixels;
  expect(domainHeight).toBeDefined();
  expect(domainHeight).toBe(mailboxHeight);
});
