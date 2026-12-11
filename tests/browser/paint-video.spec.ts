import type { Request } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { copy } from "#source/copy.ts";

const VIDEO_PATH = "/videos/paint-by-number.mp4";

function isVideoRequest(request: Request): boolean {
  return new URL(request.url()).pathname === VIDEO_PATH;
}

test("the bonus video loads only once the visitor reaches it", async ({ page }) => {
  const videoRequests: Request[] = [];
  page.on("request", (request) => {
    if (isVideoRequest(request)) {
      videoRequests.push(request);
    }
  });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(videoRequests).toEqual([]);
  const videoRequest = page.waitForRequest(isVideoRequest);
  await page.getByLabel(copy.text.paintByNumberVideoLabel).scrollIntoViewIfNeeded();
  await videoRequest;
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("the bonus video waits for the visitor to press play", async ({ page }) => {
    const videoRequests: Request[] = [];
    page.on("request", (request) => {
      if (isVideoRequest(request)) {
        videoRequests.push(request);
      }
    });
    await page.goto("/");
    const video = page.getByLabel(copy.text.paintByNumberVideoLabel);
    await video.scrollIntoViewIfNeeded();
    await expect(video).toHaveAttribute("controls", "");
    expect(videoRequests).toEqual([]);
  });
});
