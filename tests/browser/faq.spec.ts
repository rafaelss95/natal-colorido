import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

test.use({ reducedMotion: "reduce" });

test("one question opens at a time", async ({ page }) => {
  await page.goto("/");
  const price = page.getByRole("button", { name: copy.text.faqPriceQuestion });
  const delivery = page.getByRole("button", { name: copy.text.faqDeliveryQuestion });
  await price.click();
  await expect(price).toHaveAttribute("aria-expanded", "true");
  await delivery.click();
  await expect(delivery).toHaveAttribute("aria-expanded", "true");
  await expect(price).toHaveAttribute("aria-expanded", "false");
});
