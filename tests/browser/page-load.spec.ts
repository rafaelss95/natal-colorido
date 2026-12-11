import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

test.use({ reducedMotion: "reduce" });

test("the page loads without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() !== "error") {
      return;
    }
    errors.push(message.text());
  });
  await page.goto("/");
  const question = page.getByRole("button", { name: copy.text.faqPriceQuestion });
  await question.scrollIntoViewIfNeeded();
  await expect(question).toBeInViewport();
  expect(errors).toEqual([]);
});
