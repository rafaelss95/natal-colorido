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

test("a first visit follows the device theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: copy.text.themeLightLabel })).toBeVisible();
});

test("a first visit is light when the device has no theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "no-preference" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: copy.text.themeDarkLabel })).toBeVisible();
});

test("a saved theme wins over the device theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.getByRole("button", { name: copy.text.themeLightLabel }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: copy.text.themeDarkLabel })).toBeVisible();
});
