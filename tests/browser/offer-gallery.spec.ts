import { expect, test } from "@playwright/test";
import { copy, formatCopyText } from "#source/copy.ts";

const trainLabel = formatCopyText(copy.text.slideColorTitle, { title: copy.text.pageTrain });

test.use({ reducedMotion: "reduce" });

test("a thumbnail shows its slide", async ({ page }) => {
  await page.goto("/");
  const thumbnail = page.getByRole("button", {
    name: formatCopyText(copy.text.viewSlide, { label: trainLabel }),
  });
  await thumbnail.click();
  await expect(thumbnail).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("img", { name: trainLabel })).toBeVisible();
});
