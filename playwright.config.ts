import { defineConfig } from '@playwright/test';

const CONTINUOUS_INTEGRATION_RETRY_COUNT = 2;
const PREVIEW_PORT_NUMBER = 4321;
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
    { name: 'desktop', use: { deviceScaleFactor: 1, viewport: { height: 900, width: 1440 } } },
    {
      grepInvert: /dark theme/u,
      name: 'phone',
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
    timezoneId: 'America/Sao_Paulo',
  },
  webServer: {
    command: `npm run preview -- --ignore-lock --port ${String(PREVIEW_PORT_NUMBER)}`,
    port: PREVIEW_PORT_NUMBER,
    reuseExistingServer: !isContinuousIntegration,
  },
});
