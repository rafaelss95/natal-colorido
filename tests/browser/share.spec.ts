import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

const COPIED_DURATION_IN_MILLISECONDS = 2000;

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

test("the WhatsApp button opens WhatsApp with the message and the site address", async ({
  page,
}) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: copy.text.shareWhatsAppLabel });
  const href = new URL((await link.getAttribute("href")) ?? "");
  expect(href.origin).toBe("https://wa.me");
  const [lead = ""] = copy.text.shareMessage.split("{url}");
  expect(href.searchParams.get("text")?.startsWith(lead)).toBe(true);
  expect(href.searchParams.get("text")).toMatch(/https:\/\/\S+\/$/u);
});

test("the copy button copies the link and says so in a tooltip", async ({ page }) => {
  await page.goto("/");
  const copyButton = page.getByRole("button", { name: copy.text.shareCopyLabel });
  await copyButton.click();
  await expect(copyButton).toHaveAttribute("data-tooltip-shown", "");
  await expect(page.getByText(copy.text.shareCopied, { exact: true })).toHaveCount(1);
  await expect(page.getByText(copy.text.shareLabel, { exact: true })).toBeVisible();
  await expect(copyButton).not.toHaveAttribute("data-tooltip-shown");
});

test("the copy tooltip stays hidden after the copied message until the pointer leaves", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  const copyButton = page.getByRole("button", { name: copy.text.shareCopyLabel });
  await copyButton.click();
  await expect(copyButton).toHaveAttribute("data-tooltip-shown", "");
  await page.clock.fastForward(COPIED_DURATION_IN_MILLISECONDS);
  await expect(copyButton).toHaveAttribute("data-tooltip-dismissed", "");
  await expect
    .poll(() => copyButton.evaluate((element) => getComputedStyle(element, "::after").opacity))
    .toBe("0");
  await page.mouse.move(0, 0);
  await expect(copyButton).not.toHaveAttribute("data-tooltip-dismissed");
});

test("pointing at another button hides the copied message", async ({ page }) => {
  await page.goto("/");
  const copyButton = page.getByRole("button", { name: copy.text.shareCopyLabel });
  await copyButton.click();
  await expect(copyButton).toHaveAttribute("data-tooltip-shown", "");
  await page.getByRole("link", { name: copy.text.shareWhatsAppLabel }).hover();
  await expect(copyButton).not.toHaveAttribute("data-tooltip-shown");
});
