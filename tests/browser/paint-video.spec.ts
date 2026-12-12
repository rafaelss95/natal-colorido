import type { Request } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';

const VIDEO_PATH = '/videos/paint-by-number.mp4';

function isVideoRequest(request: Request): boolean {
  return new URL(request.url()).pathname === VIDEO_PATH;
}

test('the bonus video loads only once the visitor reaches it', async ({ page }) => {
  const videoRequests: Request[] = [];
  page.on('request', (request) => {
    if (isVideoRequest(request)) {
      videoRequests.push(request);
    }
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(videoRequests).toEqual([]);
  const videoRequest = page.waitForRequest(isVideoRequest);
  await page.getByLabel(copy.text.paintByNumberVideoLabel).scrollIntoViewIfNeeded();
  await videoRequest;
});

test('with reduced motion the bonus video waits for the visitor to press play', async ({
  page,
}) => {
  const videoRequests: Request[] = [];
  page.on('request', (request) => {
    if (isVideoRequest(request)) {
      videoRequests.push(request);
    }
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const video = page.getByLabel(copy.text.paintByNumberVideoLabel);
  await video.scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: copy.text.paintByNumberVideoPlay })).toBeVisible();
  expect(videoRequests).toEqual([]);
});

test('the visitor can pause and resume the bonus video', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel(copy.text.paintByNumberVideoLabel).scrollIntoViewIfNeeded();
  const pause = page.getByRole('button', { name: copy.text.paintByNumberVideoPause });
  await pause.click();
  const play = page.getByRole('button', { name: copy.text.paintByNumberVideoPlay });
  await expect(play).toBeVisible();
  await play.click();
  await expect(pause).toBeVisible();
});
