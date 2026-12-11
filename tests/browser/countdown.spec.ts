import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

const CHRISTMAS_EVE_NIGHT = new Date("2026-12-24T22:30:00-03:00");

test.use({ timezoneId: "Europe/Lisbon" });

test("a visitor in Lisbon sees the countdown on Brasilia time", async ({ page }) => {
  await page.clock.install({ time: CHRISTMAS_EVE_NIGHT });
  await page.goto("/");
  await expect(page.getByText(copy.text.finalCountdownOne)).toBeAttached();
});
