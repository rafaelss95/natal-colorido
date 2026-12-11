import { expect, test } from "@playwright/test";
import { accessibilityViolations, revealWholePage } from "#tests/browser/accessibility-steps.ts";
import { ColorScheme } from "#tests/browser/color-scheme.ts";

test.use({ reducedMotion: "reduce" });

test("the page has no accessibility violations in the light theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: ColorScheme.LIGHT });
  await page.goto("/");
  await revealWholePage(page);
  expect(await accessibilityViolations(page)).toEqual([]);
});

test("the page has no accessibility violations in the dark theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: ColorScheme.DARK });
  await page.goto("/");
  await revealWholePage(page);
  expect(await accessibilityViolations(page)).toEqual([]);
});
