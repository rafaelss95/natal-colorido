import type { Locator, Page, Request } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { gotoAndSettle } from '#tests/browser/network-steps';

const VIDEO_PATH = '/videos/game-preview-h264.mp4';

test('the game video loads only once the visitor reaches it', async ({ page }) => {
  const videoRequests = watchRequests(page);
  await gotoAndSettle(page, '/');
  expect(videoRequests).toStrictEqual([]);
  const videoRequest = page.waitForRequest(isVideoRequest);
  await page.getByLabel(copy.text.gamePreviewVideoLabel).scrollIntoViewIfNeeded();
  await videoRequest;
});

test('with reduced motion the game video waits for the visitor to press play', async ({ page }) => {
  const videoRequests = watchRequests(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByLabel(copy.text.gamePreviewVideoLabel).scrollIntoViewIfNeeded();
  await expect(videoToggle(page, copy.text.videoPlay)).toBeVisible();
  expect(videoRequests).toStrictEqual([]);
});

test('the game video plays when the visitor comes back after scrolling past it while it loads', async ({
  page,
}) => {
  const { promise: heldVideo, resolve: releaseVideo } = Promise.withResolvers<void>();
  const { promise: videoRequested, resolve: markVideoRequested } = Promise.withResolvers<void>();
  await page.route(
    (url) => url.pathname === VIDEO_PATH,
    async (route) => {
      markVideoRequested();
      await heldVideo;
      await route.continue();
    },
  );
  await page.goto('/');
  const video = page.getByLabel(copy.text.gamePreviewVideoLabel);
  await video.scrollIntoViewIfNeeded();
  await videoRequested;
  await page.getByRole('heading', { level: 1 }).scrollIntoViewIfNeeded();
  await expect(videoToggle(page, copy.text.videoPlay)).toBeVisible();
  await video.scrollIntoViewIfNeeded();
  releaseVideo();
  await expect(videoToggle(page, copy.text.videoPause)).toBeVisible();
});

test('the visitor can pause and resume the game video', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel(copy.text.gamePreviewVideoLabel).scrollIntoViewIfNeeded();
  const pause = videoToggle(page, copy.text.videoPause);
  await expect(pause).toBeVisible();
  await clickWhenStill(pause);
  const play = videoToggle(page, copy.text.videoPlay);
  await expect(play).toBeVisible();
  await clickWhenStill(play);
  await expect(pause).toBeVisible();
});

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

function isVideoRequest(request: Request): boolean {
  return new URL(request.url()).pathname === VIDEO_PATH;
}

function videoToggle(page: Page, name: string): Locator {
  return page
    .locator('[data-part="loop-video"]')
    .filter({ has: page.getByLabel(copy.text.gamePreviewVideoLabel) })
    .getByRole('button', { name });
}

function watchRequests(page: Page): ReadonlyArray<Request> {
  const requests: Request[] = [];
  page.on('request', (request) => {
    if (isVideoRequest(request)) {
      requests.push(request);
    }
  });
  return requests;
}
