import { defineConfig } from "@playwright/test";

const PREVIEW_PORT_NUMBER = 4321;
const isContinuousIntegration = process.env.CI != null;

export default defineConfig({
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixels: 100,
      threshold: 0.02,
    },
  },
  forbidOnly: isContinuousIntegration,
  fullyParallel: true,
  projects: [
    {
      name: "desktop",
      use: { deviceScaleFactor: 1, viewport: { height: 900, width: 1440 } },
    },
    {
      grepInvert: /dark theme/u,
      name: "phone",
      use: {
        deviceScaleFactor: 1,
        hasTouch: true,
        isMobile: true,
        viewport: { height: 844, width: 390 },
      },
    },
    {
      grepInvert: /dark theme/u,
      name: "tablet",
      use: {
        deviceScaleFactor: 1,
        hasTouch: true,
        isMobile: true,
        viewport: { height: 1180, width: 820 },
      },
    },
  ],
  reporter: isContinuousIntegration ? [["github"], ["html", { open: "never" }]] : "list",
  snapshotPathTemplate: "tests/browser/screenshots/{projectName}/{arg}{ext}",
  testDir: "tests/browser",
  use: {
    baseURL: `http://localhost:${String(PREVIEW_PORT_NUMBER)}`,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
  },
  webServer: {
    command: `npm run preview -- --ignore-lock --port ${String(PREVIEW_PORT_NUMBER)}`,
    port: PREVIEW_PORT_NUMBER,
    reuseExistingServer: !isContinuousIntegration,
  },
});
