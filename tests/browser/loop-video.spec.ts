import type { Page, Request } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const videos = [
  { label: copy.text.familyVideoLabel, path: '/videos/family-coloring.mp4' },
  { label: copy.text.paintByNumberVideoLabel, path: '/videos/paint-by-number.mp4' },
] as const;

for (const { label, path } of videos) {
  test(`the video "${label}" loads only once the visitor reaches it`, async ({ page }) => {
    const videoRequests = watchRequests(page, path);
    await page.goto('/', { waitUntil: 'networkidle' });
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

  test(`the visitor can pause and resume the video "${label}"`, async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(label).scrollIntoViewIfNeeded();
    const pause = videoToggle(page, label, copy.text.videoPause);
    await pause.click();
    const play = videoToggle(page, label, copy.text.videoPlay);
    await expect(play).toBeVisible();
    await play.click();
    await expect(pause).toBeVisible();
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
