import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

test.use({ reducedMotion: "reduce" });

test("the theme toggle switches and remembers the theme", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: copy.text.themeDarkLabel }).click();
  await expect(page.getByRole("button", { name: copy.text.themeLightLabel })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: copy.text.themeLightLabel })).toBeVisible();
});
