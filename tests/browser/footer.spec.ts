import { expect, test } from '@playwright/test';
import { copy, formatCopyText } from '#source/copy';
import { GAME_PATH } from '#source/game-drawings';

const MINIMUM_TOUCH_TARGET_IN_PIXELS = 44;
const PHONE_WIDTH_LIMIT_IN_PIXELS = 640;

test.skip(
  ({ viewport }) => (viewport?.width ?? 0) >= PHONE_WIDTH_LIMIT_IN_PIXELS,
  'only phones need the larger touch targets',
);

const footerPaymentText = formatCopyText(copy.text.footerPayment, {
  methods: copy.text.paymentMethods,
});
const footerSignatureText = formatCopyText(copy.text.footerSignature, {
  year: new Date().getFullYear(),
});

for (const path of ['/', GAME_PATH]) {
  test(`the footer links on ${path} are at least 44 px tall on phones`, async ({ page }) => {
    await page.goto(path);
    const footer = page.locator('[data-part="site-footer"]');
    await footer.scrollIntoViewIfNeeded();
    const controls = await footer.getByRole('link').or(footer.getByRole('button')).all();
    expect(controls.length).toBeGreaterThan(0);
    for (const control of controls) {
      const box = await control.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(MINIMUM_TOUCH_TARGET_IN_PIXELS);
    }
  });

  test(`the footer on ${path} fits its links and text on phones`, async ({ page }) => {
    await page.goto(path);
    const footer = page.locator('[data-part="site-footer"]');
    await footer.scrollIntoViewIfNeeded();
    const footerBox = await footer.boundingBox();
    const footerTop = footerBox?.y ?? 0;
    const footerBottom = footerTop + (footerBox?.height ?? 0);
    const contents = [
      ...(await footer.getByRole('link').or(footer.getByRole('button')).all()),
      footer.getByText(copy.text.footerText),
      footer.getByText(footerPaymentText),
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
