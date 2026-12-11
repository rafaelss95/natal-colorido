import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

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

test("the copy button copies the link and says so", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: copy.text.shareCopyLabel }).click();
  await expect(page.getByText(copy.text.shareCopied, { exact: true })).toBeVisible();
  await expect(page.getByText(copy.text.shareLabel, { exact: true })).toBeVisible();
});

test("without a share sheet the Instagram button copies the link for pasting", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: copy.text.shareInstagramLabel }).click();
  await expect(page.getByText(copy.text.shareInstagramCopied, { exact: true })).toBeVisible();
});
