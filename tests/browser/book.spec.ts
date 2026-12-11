import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

test.use({ reducedMotion: "reduce" });

test("the book turns forward and back", async ({ page }) => {
  await page.goto("/");
  const firstPage = page
    .locator('[data-part="book"]')
    .getByRole("img", { exact: true, name: copy.text.pageCrispim });
  await firstPage.scrollIntoViewIfNeeded();
  await expect(firstPage).toBeVisible();
  await page.getByRole("button", { name: copy.text.nextPage }).click();
  await expect(firstPage).toBeHidden();
  await page.getByRole("button", { name: copy.text.previousPage }).click();
  await expect(firstPage).toBeVisible();
});
