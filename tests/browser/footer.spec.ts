import { expect, test } from '@playwright/test';
import { copy, footerSignature, paymentSummary } from '#source/copy';
import { ebook } from '#source/ebook';
import { GAME_PATH } from '#source/game-drawings';
import { requiredBox } from '#tests/browser/boxes';
import { pageName } from '#tests/browser/page-names';

const PHONE_WIDTH_LIMIT_IN_PIXELS = 640;

test.skip(
  ({ viewport }) => (viewport?.width ?? 0) >= PHONE_WIDTH_LIMIT_IN_PIXELS,
  'only phones keep the footer to one line of links',
);

const FOOTER_SIGNATURE_TEXT = footerSignature(new Date().getFullYear());

for (const path of ['/', GAME_PATH]) {
  test(`the footer of the ${pageName(path)} fits its links and text on phones`, async ({
    page,
  }) => {
    await page.goto(path);
    const footer = page.locator('[data-part="footer"]');
    await footer.scrollIntoViewIfNeeded();
    const footerBox = await requiredBox(footer, 'footer');
    const footerTop = footerBox.y;
    const footerBottom = footerTop + footerBox.height;
    const contents = [
      ...(await footer.getByRole('link').or(footer.getByRole('button')).all()),
      footer.getByText(copy.text.footerText),
      footer.getByText(paymentSummary(ebook.guaranteeInDays)),
      footer.getByText(FOOTER_SIGNATURE_TEXT),
    ];
    for (const content of contents) {
      const box = await requiredBox(content, 'box');
      expect(box).not.toBeNull();
      expect(box.y).toBeGreaterThanOrEqual(footerTop);
      expect(box.y + box.height).toBeLessThanOrEqual(footerBottom);
    }
  });
}
