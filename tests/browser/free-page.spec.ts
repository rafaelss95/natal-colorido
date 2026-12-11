import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

test("a visitor can download one page for free", async ({ page }) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: copy.text.freePageLabel });
  await link.scrollIntoViewIfNeeded();
  await expect(link).toHaveAttribute("download", copy.text.freePageFileName);
  const downloadEvent = page.waitForEvent("download");
  await link.click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe(copy.text.freePageFileName);
});
