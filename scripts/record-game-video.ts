import type { BrowserContext, Page } from '@playwright/test';
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { drawingData } from '#assets/game/teddy/data';
import { shownColorNumbers } from '#source/drawing-data';
import { HiddenDrawingError } from '#source/errors/hidden-drawing-error';
import { RestlessPageError } from '#source/errors/restless-page-error';
import { StuckPressError } from '#source/errors/stuck-press-error';
import { GAME_PATH } from '#source/game-drawings';
import { startPreviewServer } from '#source/preview-server';
import { reportProblems } from '#source/problem-report';

const CELEBRATION_HOLD_IN_MILLISECONDS = 2200;
const CLOCK_ALIGNMENT_IN_MILLISECONDS = 1000;
const COLOR_PAUSE_IN_MILLISECONDS = 300;
const CROSSFADE_IN_MILLISECONDS = 600;
const ENCODER_THREAD_COUNT = 1;
const RELEASE_POLL_IN_MILLISECONDS = 20;
const FRAME_RATE = 30;
const HALF = 0.5;
const JPEG_QUALITY_PERCENT = 92;
const LOAD_WAIT_IN_MILLISECONDS = 1500;
const MAXIMUM_CAPTURE_ATTEMPT_COUNT = 10;
const MAXIMUM_RELEASE_POLL_COUNT = 100;
const MILLISECONDS_PER_SECOND = 1000;
const FRAME_DURATION_IN_MILLISECONDS = MILLISECONDS_PER_SECOND / FRAME_RATE;
const FRAME_NUMBER_DIGIT_COUNT = 5;
const OPENING_HOLD_IN_MILLISECONDS = 900;
const PAINTED_HEIGHT_IN_PIXELS = 1200;
const PAINTED_WIDTH_IN_PIXELS = 720;
const POSTER_QUALITY_SCALE = 4;
const PREVIEW_PORT_NUMBER = 4331;
const RANDOM_SEED = 2026;
const RECORDING_START = new Date('2026-12-15T12:00:00-03:00');
const TAP_INTERVAL_IN_MILLISECONDS = 120;
const VIDEO_HEIGHT_IN_PIXELS = 960;
const VIDEO_QUALITY_FACTOR = 27;
const VIDEO_WIDTH_IN_PIXELS = 720;
const VIEWPORT_HEIGHT_IN_PIXELS = 800;
const DRAWING_ID = 'teddy';
const PAINTED_PATH = 'src/assets/videos/game-preview-painted.jpg';
const PAINTED_SCALE = `scale=${String(PAINTED_WIDTH_IN_PIXELS)}:${String(PAINTED_HEIGHT_IN_PIXELS)}:flags=lanczos`;
const POSTER_PATH = 'src/assets/videos/game-preview-poster.jpg';
const TAP_HIGHLIGHT_STYLE = '* { -webkit-tap-highlight-color: transparent; }';
const VIDEO_PATH = 'public/videos/game-preview-h264.mp4';
const VIDEO_SCALE = `scale=${String(VIDEO_WIDTH_IN_PIXELS)}:${String(VIDEO_HEIGHT_IN_PIXELS)}:flags=lanczos`;
const ZOOM_PASS_THROUGH_STYLE = '[data-part="game-zoom"] { pointer-events: none; }';

class FrameRecorder {
  #frameCount = 0;
  readonly #frameFolder: string;
  readonly page: Page;

  constructor(page: Page, frameFolder: string) {
    this.#frameFolder = frameFolder;
    this.page = page;
  }

  get frameCount(): number {
    return this.#frameCount;
  }

  async film(durationInMilliseconds: number): Promise<void> {
    const frameCount = Math.round(durationInMilliseconds / FRAME_DURATION_IN_MILLISECONDS);
    for (let frame = 0; frame < frameCount; frame += 1) {
      await advanceFrame(this.page, this.#frameCount);
      writeFileSync(
        framePath(this.#frameFolder, this.#frameCount),
        await stableScreenshot(this.page),
      );
      this.#frameCount += 1;
    }
  }
}

async function advanceFrame(page: Page, frame: number): Promise<void> {
  await page.clock.runFor(FRAME_DURATION_IN_MILLISECONDS);
  await page.evaluate(
    ({ step, time }) => {
      const clock = globalThis as AnimationClock;
      clock.animationStarts ??= new WeakMap();
      for (const animation of document.getAnimations()) {
        animation.pause();
        const startTime = clock.animationStarts.get(animation) ?? time;
        clock.animationStarts.set(animation, startTime);
        animation.currentTime = time - startTime + step;
      }
    },
    { step: FRAME_DURATION_IN_MILLISECONDS, time: frame * FRAME_DURATION_IN_MILLISECONDS },
  );
}

async function alignClock(page: Page): Promise<void> {
  const pageTime = await page.evaluate(() => performance.now());
  await page.clock.runFor(
    CLOCK_ALIGNMENT_IN_MILLISECONDS - (pageTime % CLOCK_ALIGNMENT_IN_MILLISECONDS),
  );
}

async function stableScreenshot(page: Page): Promise<Buffer> {
  let previous = await page.screenshot({ quality: JPEG_QUALITY_PERCENT, type: 'jpeg' });
  for (let attempt = 1; attempt < MAXIMUM_CAPTURE_ATTEMPT_COUNT; attempt += 1) {
    const next = await page.screenshot({ quality: JPEG_QUALITY_PERCENT, type: 'jpeg' });
    if (next.equals(previous)) {
      return next;
    }
    previous = next;
  }
  throw new RestlessPageError(MAXIMUM_CAPTURE_ATTEMPT_COUNT);
}

async function settleAnimations(page: Page): Promise<void> {
  await page.evaluate(() => {
    for (const animation of document.getAnimations()) {
      if (animation.effect?.getComputedTiming().endTime === Number.POSITIVE_INFINITY) {
        animation.cancel();
        continue;
      }
      animation.finish();
    }
  });
}

function encodeVideo(frameFolder: string, frameCount: number): void {
  const durationInSeconds = frameCount / FRAME_RATE;
  const crossfadeInSeconds = CROSSFADE_IN_MILLISECONDS / MILLISECONDS_PER_SECOND;
  const temporaryPath = join(frameFolder, 'video.mp4');
  execFileSync(
    'ffmpeg',
    [
      ['-v', 'error', '-y'],
      ['-framerate', String(FRAME_RATE), '-i', join(frameFolder, 'frame-%05d.jpg')],
      ['-loop', '1', '-framerate', String(FRAME_RATE), '-t', String(crossfadeInSeconds)],
      ['-i', framePath(frameFolder, 0)],
      [
        '-filter_complex',
        `[0:v][1:v]xfade=transition=fade:duration=${String(crossfadeInSeconds)}:offset=${String(durationInSeconds - crossfadeInSeconds)},${VIDEO_SCALE},format=yuv420p`,
      ],
      ['-c:v', 'libx264', '-crf', String(VIDEO_QUALITY_FACTOR), '-preset', 'veryslow'],
      ['-psy-rd', '0:0', '-bf', '8', '-refs', '6', '-g', String(frameCount)],
      ['-threads', String(ENCODER_THREAD_COUNT)],
      ['-movflags', '+faststart', '-an', temporaryPath],
    ].flat(),
  );
  mkdirSync(dirname(VIDEO_PATH), { recursive: true });
  renameSync(temporaryPath, VIDEO_PATH);
}

function framePath(frameFolder: string, frameNumber: number): string {
  return join(
    frameFolder,
    `frame-${String(frameNumber).padStart(FRAME_NUMBER_DIGIT_COUNT, '0')}.jpg`,
  );
}

async function openGame(page: Page, address: string): Promise<void> {
  await page.addInitScript(seedRandomNumbers, RANDOM_SEED);
  await page.clock.install({ time: RECORDING_START });
  await page.clock.pauseAt(RECORDING_START.getTime() + LOAD_WAIT_IN_MILLISECONDS);
  await page.goto(new URL(`${GAME_PATH}#${DRAWING_ID}`, address).href);
  await page.addStyleTag({ content: TAP_HIGHLIGHT_STYLE });
  await page.clock.runFor(LOAD_WAIT_IN_MILLISECONDS);
  await page.locator('[data-part="game-fullscreen"]').tap();
  await waitForRelease(page);
  await page.clock.runFor(LOAD_WAIT_IN_MILLISECONDS);
}

async function paintDrawing(recording: FrameRecorder): Promise<void> {
  const { page } = recording;
  const bounds = await page.locator('[data-part="game-paint"]').boundingBox();
  if (bounds == null) {
    throw new HiddenDrawingError();
  }
  for (const number of shownColorNumbers(drawingData.palette, drawingData.regions).keys()) {
    await page
      .locator(`[data-part="game-number-swatches"] [data-number="${String(number)}"]`)
      .tap();
    await waitForRelease(page);
    await recording.film(COLOR_PAUSE_IN_MILLISECONDS);
    for (const { label } of drawingData.regions.filter((region) => region.number === number)) {
      if (label == null) {
        continue;
      }
      await page.touchscreen.tap(
        bounds.x + ((label.column + HALF) / drawingData.width) * bounds.width,
        bounds.y + ((label.row + HALF) / drawingData.height) * bounds.height,
      );
      await waitForRelease(page);
      await recording.film(TAP_INTERVAL_IN_MILLISECONDS);
    }
  }
}

async function record(address: string): Promise<void> {
  const frameFolder = mkdtempSync(join(tmpdir(), 'game-video-'));
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      bypassCSP: true,
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
      viewport: { height: VIEWPORT_HEIGHT_IN_PIXELS, width: 600 },
    });
    const page = await context.newPage();
    await openGame(page, address);
    await page.addStyleTag({ content: ZOOM_PASS_THROUGH_STYLE });
    await settleAnimations(page);
    await alignClock(page);
    const recording = new FrameRecorder(page, frameFolder);
    await recording.film(OPENING_HOLD_IN_MILLISECONDS);
    await paintDrawing(recording);
    await recording.film(CELEBRATION_HOLD_IN_MILLISECONDS);
    encodeVideo(frameFolder, recording.frameCount);
    saveStill(frameFolder, framePath(frameFolder, 0), POSTER_PATH, VIDEO_SCALE);
    await savePaintedDrawing(context, frameFolder, address);
  } finally {
    await browser.close();
    rmSync(frameFolder, { force: true, recursive: true });
  }
}

async function savePaintedDrawing(
  context: BrowserContext,
  frameFolder: string,
  address: string,
): Promise<void> {
  const page = await context.newPage();
  await page.setViewportSize({ height: VIEWPORT_HEIGHT_IN_PIXELS, width: 480 });
  await openGame(page, address);
  const viewButton = page.locator('[data-part="game-done-view"]');
  if (await viewButton.isVisible()) {
    await viewButton.tap();
    await waitForRelease(page);
    await page.clock.runFor(LOAD_WAIT_IN_MILLISECONDS);
  }
  await page.locator('[data-part="game-painting"]').evaluate((painting) => {
    const sheet = painting.querySelector('[data-part="game-sheet"]');
    if (!(painting instanceof HTMLElement) || sheet == null) {
      return;
    }
    painting.style.setProperty('background-color', getComputedStyle(sheet).backgroundColor);
  });
  await settleAnimations(page);
  const screenshotPath = join(frameFolder, 'painted.jpg');
  writeFileSync(screenshotPath, await stableScreenshot(page));
  saveStill(frameFolder, screenshotPath, PAINTED_PATH, PAINTED_SCALE);
}

function saveStill(frameFolder: string, sourcePath: string, path: string, scale: string): void {
  const temporaryPath = join(frameFolder, 'still.jpg');
  execFileSync(
    'ffmpeg',
    [
      ['-v', 'error', '-y', '-i', sourcePath],
      ['-vf', scale, '-q:v', String(POSTER_QUALITY_SCALE), temporaryPath],
    ].flat(),
  );
  copyFileSync(temporaryPath, path);
}

function seedRandomNumbers(seed: number): void {
  const modulus = 2_147_483_647;
  const multiplier = 48_271;
  let state = seed;
  Math.random = () => {
    state = (state * multiplier) % modulus;
    return state / modulus;
  };
}

async function waitForRelease(page: Page): Promise<void> {
  for (let poll = 0; poll < MAXIMUM_RELEASE_POLL_COUNT; poll += 1) {
    const isPressed = await page.evaluate(() => document.querySelector(':active') != null);
    if (!isPressed) {
      return;
    }
    await new Promise((resolve) => {
      setTimeout(resolve, RELEASE_POLL_IN_MILLISECONDS);
    });
  }
  throw new StuckPressError(MAXIMUM_RELEASE_POLL_COUNT);
}

const server = await startPreviewServer(PREVIEW_PORT_NUMBER);
try {
  if (server.isReady) {
    await record(server.address);
  } else {
    process.exitCode = reportProblems([`the preview server did not answer at ${server.address}`]);
  }
} finally {
  server.stop();
}

type AnimationClock = typeof globalThis & AnimationStarts;

type AnimationStarts = { animationStarts?: WeakMap<Animation, number> };
