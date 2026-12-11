import { expect, test } from "@playwright/test";
import { siteAddress } from "#source/site-address.ts";
import { productionUrl } from "#source/site-url.ts";

const origin = productionUrl(siteAddress);

test("every page names its production address as canonical", async ({ page }) => {
  await page.goto("/privacidade");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new URL("/privacidade", origin).href,
  );
});

test("search engines get the robots rules and the sitemap", async ({ page }) => {
  const robots = await page.request.get("/robots.txt");
  expect(await robots.text()).toContain(`Sitemap: ${new URL("/sitemap.xml", origin).href}`);
  const sitemap = await page.request.get("/sitemap.xml");
  expect(sitemap.headers()["content-type"]).toContain("application/xml");
  expect(await sitemap.text()).toContain(`<loc>${new URL("/", origin).href}</loc>`);
});
