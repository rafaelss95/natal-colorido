import { expect, test } from '@playwright/test';
import { copy, footerSignature, paymentSummary } from '#source/copy';
import { ebook } from '#source/ebook';
import { GAME_PATH } from '#source/game-drawings';

const PHONE_WIDTH_LIMIT_IN_PIXELS = 640;

test.skip(
  ({ viewport }) => (viewport?.width ?? 0) >= PHONE_WIDTH_LIMIT_IN_PIXELS,
  'only phones keep the footer to one line of links',
);

const footerSignatureText = footerSignature(new Date().getFullYear());

for (const path of ['/', GAME_PATH]) {
  test(`the footer on ${path} fits its links and text on phones`, async ({ page }) => {
    await page.goto(path);
    const footer = page.locator('[data-part="footer"]');
    await footer.scrollIntoViewIfNeeded();
    const footerBox = await footer.boundingBox();
    const footerTop = footerBox?.y ?? 0;
    const footerBottom = footerTop + (footerBox?.height ?? 0);
    const contents = [
      ...(await footer.getByRole('link').or(footer.getByRole('button')).all()),
      footer.getByText(copy.text.footerText),
      footer.getByText(paymentSummary(ebook.guaranteeInDays)),
      footer.getByText(footerSignatureText),
    ];
    for (const content of contents) {
      const box = await content.boundingBox();
      expect(box).not.toBeNull();
      expect(box?.y ?? 0).toBeGreaterThanOrEqual(footerTop);
      expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(footerBottom);
    }
  });
}
