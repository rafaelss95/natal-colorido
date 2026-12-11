import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";
import { PageImage } from "#source/ebook.ts";

const colorPagesOutsideTheBook: ReadonlySet<string> = new Set(
  [PageImage.CRISPIM, PageImage.RUBI, PageImage.SLEIGH].map((image) => `${image}-color`),
);

test.use({ reducedMotion: "reduce" });

test("color pages load only when the color mode is chosen", async ({ page }) => {
  const colorFiles: string[] = [];
  page.on("request", (request) => {
    const [, name = ""] = /\/([\w-]+-color)\.[\w-]+\.svg$/u.exec(request.url()) ?? [];
    if (name.length === 0) {
      return;
    }
    colorFiles.push(name);
  });
  await page.goto("/");
  const firstPage = page
    .locator('[data-part="book"]')
    .getByRole("img", { exact: true, name: copy.text.pageCrispim });
  await firstPage.scrollIntoViewIfNeeded();
  await expect
    .poll(() => firstPage.evaluate((image: HTMLImageElement) => image.complete))
    .toBe(true);
  expect(colorFiles.filter((name) => !colorPagesOutsideTheBook.has(name))).toEqual([]);
  const colorTab = page.getByRole("tab", { name: copy.text.previewColorTab });
  await colorTab.click();
  await expect(colorTab).toHaveAttribute("aria-selected", "true");
  await expect
    .poll(() => colorFiles.some((name) => !colorPagesOutsideTheBook.has(name)))
    .toBe(true);
});
