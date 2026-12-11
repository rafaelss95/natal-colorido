import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

test("the family share link opens WhatsApp with the message and the site address", async ({
  page,
}) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: copy.text.familyShareLabel });
  const href = new URL((await link.getAttribute("href")) ?? "");
  expect(href.origin).toBe("https://wa.me");
  const [lead = ""] = copy.text.shareMessage.split("{url}");
  expect(href.searchParams.get("text")?.startsWith(lead)).toBe(true);
  expect(href.searchParams.get("text")).toMatch(/https:\/\/\S+\/$/u);
});
