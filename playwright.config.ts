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
const iphoneTestPattern = /checkout-click-(?:instagram|iphone)\.spec\.ts/u;
const isContinuousIntegration = process.env.CI != null;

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
      testIgnore: iphoneTestPattern,
      use: { deviceScaleFactor: 1, viewport: { height: 900, width: 1440 } },
    },
    { name: 'iphone', testMatch: iphoneTestPattern, use: { ...devices['iPhone 15'] } },
    {
      grepInvert: /dark theme/u,
      name: 'phone',
      testIgnore: iphoneTestPattern,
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
      testIgnore: iphoneTestPattern,
      use: {
        deviceScaleFactor: 1,
        hasTouch: true,
        isMobile: true,
        viewport: { height: 1180, width: 820 },
      },
    },
  ],
  reporter: isContinuousIntegration ? [['github'], ['html', { open: 'never' }]] : 'list',
  retries: isContinuousIntegration ? CONTINUOUS_INTEGRATION_RETRY_COUNT : 0,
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
      command: `npm run preview -- --ignore-lock --port ${String(PREVIEW_PORT_NUMBER)}`,
      port: PREVIEW_PORT_NUMBER,
      reuseExistingServer: !isContinuousIntegration,
    },
    {
      command: `npm run build -- --outDir ${PIXEL_PREVIEW_FOLDER} && npm run preview -- --ignore-lock --outDir ${PIXEL_PREVIEW_FOLDER} --port ${String(PIXEL_PREVIEW_PORT_NUMBER)}`,
      env: {
        META_PIXEL_ENABLED: 'on',
        META_PIXEL_ID: PIXEL_TEST_IDENTIFIER,
        WORKERS_CI_BRANCH: 'main',
      },
      port: PIXEL_PREVIEW_PORT_NUMBER,
      reuseExistingServer: !isContinuousIntegration,
      timeout: PIXEL_PREVIEW_TIMEOUT_IN_MILLISECONDS,
    },
  ],
});
