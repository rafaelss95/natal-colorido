import { defineConfig, devices } from '@playwright/test';
import {
  PIXEL_PREVIEW_PORT_NUMBER,
  PIXEL_PREVIEW_FOLDER,
  PIXEL_TEST_IDENTIFIER,
} from '#tests/browser/pixel-preview';

const CONTINUOUS_INTEGRATION_RETRY_COUNT = 2;
const DISCARD_PROXY_ADDRESS = 'http://127.0.0.1:9';
const LOCAL_HOSTS = 'localhost,127.0.0.1';
const PIXEL_PREVIEW_TIMEOUT_IN_MILLISECONDS = 180_000;
const PREVIEW_PORT_NUMBER = 4321;
const IPHONE_TEST_PATTERN = /checkout-click-(?:instagram|iphone)\.spec\.ts/u;
const IS_CONTINUOUS_INTEGRATION = process.env.CI != null;

export default defineConfig({
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      maxDiffPixels: 100,
      threshold: 0.02,
    },
  },
  failOnFlakyTests: true,
  forbidOnly: true,
  fullyParallel: true,
  projects: [
    {
      name: 'desktop',
      testIgnore: IPHONE_TEST_PATTERN,
      use: { deviceScaleFactor: 1, viewport: { height: 900, width: 1440 } },
    },
    { name: 'iphone', testMatch: IPHONE_TEST_PATTERN, use: { ...devices['iPhone 15'] } },
    {
      grepInvert: /dark theme/u,
      name: 'phone',
      testIgnore: IPHONE_TEST_PATTERN,
      use: {
        deviceScaleFactor: 1,
        hasTouch: true,
        isMobile: true,
        viewport: { height: 844, width: 390 },
      },
    },
    {
      grepInvert: /dark theme|on its side/u,
      name: 'tablet',
      testIgnore: IPHONE_TEST_PATTERN,
      use: {
        deviceScaleFactor: 1,
        hasTouch: true,
        isMobile: true,
        viewport: { height: 1180, width: 820 },
      },
    },
  ],
  reporter: IS_CONTINUOUS_INTEGRATION ? [['github'], ['html', { open: 'never' }]] : 'list',
  retries: IS_CONTINUOUS_INTEGRATION ? CONTINUOUS_INTEGRATION_RETRY_COUNT : 0,
  snapshotPathTemplate: 'tests/browser/screenshots/{projectName}/{arg}{ext}',
  testDir: 'tests/browser',
  use: {
    baseURL: `http://localhost:${String(PREVIEW_PORT_NUMBER)}`,
    locale: 'pt-BR',
    proxy: { bypass: LOCAL_HOSTS, server: DISCARD_PROXY_ADDRESS },
    timezoneId: 'America/Sao_Paulo',
  },
  webServer: [
    {
      command: `pnpm run preview --ignore-lock --port ${String(PREVIEW_PORT_NUMBER)}`,
      port: PREVIEW_PORT_NUMBER,
      reuseExistingServer: !IS_CONTINUOUS_INTEGRATION,
    },
    {
      command: `pnpm run build --outDir ${PIXEL_PREVIEW_FOLDER} && pnpm run preview --ignore-lock --outDir ${PIXEL_PREVIEW_FOLDER} --port ${String(PIXEL_PREVIEW_PORT_NUMBER)}`,
      env: {
        META_PIXEL_ENABLED: 'on',
        META_PIXEL_ID: PIXEL_TEST_IDENTIFIER,
        WORKERS_CI_BRANCH: 'main',
      },
      port: PIXEL_PREVIEW_PORT_NUMBER,
      reuseExistingServer: !IS_CONTINUOUS_INTEGRATION,
      timeout: PIXEL_PREVIEW_TIMEOUT_IN_MILLISECONDS,
    },
  ],
});
