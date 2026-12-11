import { expect, test } from "@playwright/test";
import { copy, formatCopyText } from "#source/copy.ts";

const colorPagesOutsideTheBook: ReadonlySet<string> = new Set([
  "crispim-color",
  "rubi-color",
  "sleigh-color",
]);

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

test("the theme toggle switches and remembers the theme", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: copy.text.themeDarkLabel }).click();
  await expect(page.getByRole("button", { name: copy.text.themeLightLabel })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: copy.text.themeLightLabel })).toBeVisible();
});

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

test("a thumbnail shows its slide", async ({ page }) => {
  await page.goto("/");
  const thumbnail = page.getByRole("button", {
    name: formatCopyText(copy.text.viewSlide, { label: copy.text.slideColorExample }),
  });
  await thumbnail.click();
  await expect(thumbnail).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("img", { name: copy.text.slideColorExample })).toBeVisible();
});
