import type { Browser, Page } from '@playwright/test';
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const BROWSER_CHANNEL = 'chromium';
const FIXED_PDF_DATE = "D:20261201000000+00'00'";
const PDF_DATE_PATTERN = /(\/(?:CreationDate|ModDate) )\(D:\d{14}[+-]\d{2}'\d{2}'\)/gu;

export async function captureImages(
  images: ReadonlyArray<CapturedImage>,
  workFolder: string,
): Promise<void> {
  await withBrowser(async (browser) => {
    for (const { html, name, pixelRatio, pngPath, viewport } of images) {
      const page = await browser.newPage({ deviceScaleFactor: pixelRatio, viewport });
      await openDocument(page, { html, name, workFolder });
      await page.screenshot({ path: pngPath });
      await page.close();
    }
  });
}

export async function printDocuments(
  documents: ReadonlyArray<PrintedDocument>,
  workFolder: string,
): Promise<void> {
  await withBrowser(async (browser) => {
    for (const { html, name, pdfPath } of documents) {
      const page = await browser.newPage();
      await openDocument(page, { html, name, workFolder });
      const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
      writeFileSync(pdfPath, withFixedDates(pdf));
      await page.close();
    }
  });
}

async function openDocument(page: Page, { html, name, workFolder }: OpenedDocument): Promise<void> {
  const htmlPath = join(workFolder, `${name}.html`);
  writeFileSync(htmlPath, html);
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

function withFixedDates(pdf: Buffer): Buffer {
  const text = pdf.toString('latin1').replaceAll(PDF_DATE_PATTERN, `$1(${FIXED_PDF_DATE})`);
  return Buffer.from(text, 'latin1');
}

async function withBrowser(run: (browser: Browser) => Promise<void>): Promise<void> {
  const browser = await chromium.launch({ channel: BROWSER_CHANNEL });
  try {
    await run(browser);
  } finally {
    await browser.close();
  }
}

type CapturedImage = {
  html: string;
  name: string;
  pixelRatio: number;
  pngPath: string;
  viewport: ImageViewport;
};

type ImageViewport = { height: number; width: number };

type OpenedDocument = { html: string; name: string; workFolder: string };

type PrintedDocument = { html: string; name: string; pdfPath: string };
