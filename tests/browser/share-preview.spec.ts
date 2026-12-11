import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

test("a shared link shows a title, a description, and an image", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    copy.text.shareTitle,
  );
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    "content",
    copy.text.metaDescription,
  );
  const image = page.locator('meta[property="og:image"]');
  await expect(image).toHaveAttribute("content", /^https:\/\/.+\/share-image\.jpg$/u);
  const response = await page.request.get("/share-image.jpg");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toBe("image/jpeg");
});
