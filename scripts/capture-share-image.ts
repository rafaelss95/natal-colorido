import { chromium } from '@playwright/test';
import { reportProblems } from '#source/checks/report';
import { startPreviewServer } from '#source/preview-server';
import { SHARE_IMAGE_PATH, SHARE_IMAGE_WIDTH_IN_PIXELS } from '#source/share-image';

const PREVIEW_PORT_NUMBER = 4332;
const VIEWPORT_WIDTH_IN_PIXELS = 1040;
const SHARE_STYLE = `
  header, .hero-buy, .hero-lead, [data-part="cookie-banner"], [data-part="page-scroll-indicator"] {
    display: none !important;
  }
  .hero {
    --page-gutter: 2.5rem;
    min-height: calc(100cqh - 1.5rem) !important;
  }
  .hero-grid {
    align-items: center !important;
    padding-block: 0 !important;
  }
`;

async function capture(address: string): Promise<void> {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      bypassCSP: true,
      colorScheme: 'light',
      deviceScaleFactor: SHARE_IMAGE_WIDTH_IN_PIXELS / VIEWPORT_WIDTH_IN_PIXELS,
      reducedMotion: 'reduce',
      viewport: { height: 546, width: VIEWPORT_WIDTH_IN_PIXELS },
    });
    const page = await context.newPage();
    await page.goto(address, { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: SHARE_STYLE });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      animations: 'disabled',
      path: `public${SHARE_IMAGE_PATH}`,
      quality: 88,
      type: 'jpeg',
    });
  } finally {
    await browser.close();
  }
}

const server = await startPreviewServer(PREVIEW_PORT_NUMBER);
try {
  if (server.isReady) {
    await capture(server.address);
  } else {
    process.exitCode = reportProblems([`the preview server did not answer at ${server.address}`]);
  }
} finally {
  server.stop();
}
