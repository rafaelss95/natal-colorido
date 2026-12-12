import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

test.use({ reducedMotion: "reduce" });

test("one question opens at a time", async ({ page }) => {
  await page.goto("/");
  const price = page.getByRole("button", { name: copy.text.faqPriceQuestion });
  const delivery = page.getByRole("button", { name: copy.text.faqPrintQuestion });
  await price.click();
  await expect(price).toHaveAttribute("aria-expanded", "true");
  await delivery.click();
  await expect(delivery).toHaveAttribute("aria-expanded", "true");
  await expect(price).toHaveAttribute("aria-expanded", "false");
});

test("the book details open into view and leave the questions alone", async ({ page }) => {
  await page.goto("/");
  const price = page.getByRole("button", { name: copy.text.faqPriceQuestion });
  await price.click();
  const details = page.getByRole("button", { name: copy.text.detailsSummary });
  await details.scrollIntoViewIfNeeded();
  await details.click();
  await expect(details).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(copy.text.detailAccess, { exact: true })).toBeInViewport();
  await expect(price).toHaveAttribute("aria-expanded", "true");
});
