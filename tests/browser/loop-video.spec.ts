import type { Locator, Page, Request } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { gotoAndSettle } from '#tests/browser/network-steps';

const videos = [
  { label: copy.text.gamePreviewVideoLabel, path: '/videos/game-preview.mp4' },
] as const;

for (const { label, path } of videos) {
  test(`the video "${label}" loads only once the visitor reaches it`, async ({ page }) => {
    const videoRequests = watchRequests(page, path);
    await gotoAndSettle(page, '/');
    expect(videoRequests).toEqual([]);
    const videoRequest = page.waitForRequest((request) => isVideoRequest(request, path));
    await page.getByLabel(label).scrollIntoViewIfNeeded();
    await videoRequest;
  });

  test(`with reduced motion the video "${label}" waits for the visitor to press play`, async ({
    page,
  }) => {
    const videoRequests = watchRequests(page, path);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.getByLabel(label).scrollIntoViewIfNeeded();
    await expect(videoToggle(page, label, copy.text.videoPlay)).toBeVisible();
    expect(videoRequests).toEqual([]);
  });

  test(`the video "${label}" plays when the visitor comes back after scrolling past it while it loads`, async ({
    page,
  }) => {
    const { promise: heldVideo, resolve: releaseVideo } = Promise.withResolvers<void>();
    const { promise: videoRequested, resolve: markVideoRequested } = Promise.withResolvers<void>();
    await page.route(
      (url) => url.pathname === path,
      async (route) => {
        markVideoRequested();
        await heldVideo;
        await route.continue();
      },
    );
    await page.goto('/');
    const video = page.getByLabel(label);
    await video.scrollIntoViewIfNeeded();
    await videoRequested;
    await page.getByRole('heading', { level: 1 }).scrollIntoViewIfNeeded();
    await expect(videoToggle(page, label, copy.text.videoPlay)).toBeVisible();
    await video.scrollIntoViewIfNeeded();
    releaseVideo();
    await expect(videoToggle(page, label, copy.text.videoPause)).toBeVisible();
  });

  test(`the visitor can pause and resume the video "${label}"`, async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(label).scrollIntoViewIfNeeded();
    const pause = videoToggle(page, label, copy.text.videoPause);
    await expect(pause).toBeVisible();
    await clickWhenStill(pause);
    const play = videoToggle(page, label, copy.text.videoPlay);
    await expect(play).toBeVisible();
    await clickWhenStill(play);
    await expect(pause).toBeVisible();
  });
}

async function clickWhenStill(toggle: Locator): Promise<void> {
  await expect.poll(() => isMoving(toggle)).toBe(false);
  await toggle.click();
}

function isMoving(toggle: Locator): Promise<boolean> {
  return toggle.evaluate((element) => {
    for (let node: Element | null = element; node != null; node = node.parentElement) {
      if (node.getAnimations().length > 0) {
        return true;
      }
    }
    return false;
  });
}

function isVideoRequest(request: Request, path: string): boolean {
  return new URL(request.url()).pathname === path;
}

function videoToggle(page: Page, label: string, name: string) {
  return page
    .locator('[data-part="loop-video"]')
    .filter({ has: page.getByLabel(label) })
    .getByRole('button', { name });
}

function watchRequests(page: Page, path: string): ReadonlyArray<Request> {
  const requests: Request[] = [];
  page.on('request', (request) => {
    if (isVideoRequest(request, path)) {
      requests.push(request);
    }
  });
  return requests;
}
