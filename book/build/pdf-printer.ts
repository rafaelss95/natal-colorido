import type { Browser, Page } from '@playwright/test';
import { chromium } from '@playwright/test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const BROWSER_CHANNEL = 'chromium';
const HTML_FILE_NAME = 'document.html';
const FIXED_PDF_DATE = "D:20261201000000+00'00'";
const PDF_DATE_PATTERN = /(\/(?:CreationDate|ModDate) )\(D:\d{14}[+-]\d{2}'\d{2}'\)/gu;

export async function captureImages(images: ReadonlyArray<CapturedImage>): Promise<void> {
  await withBrowser(async (browser, workFolder) => {
    for (const { html, pixelRatio, pngPath, viewport } of images) {
      const page = await browser.newPage({ deviceScaleFactor: pixelRatio, viewport });
      await openDocument(page, html, workFolder);
      await page.screenshot({ path: pngPath });
      await page.close();
    }
  });
}

export async function printDocuments(documents: ReadonlyArray<PrintedDocument>): Promise<void> {
  await withBrowser(async (browser, workFolder) => {
    for (const { html, pdfPath } of documents) {
      const page = await browser.newPage();
      await openDocument(page, html, workFolder);
      const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
      writeFileSync(pdfPath, withFixedDates(pdf));
      await page.close();
    }
  });
}

async function openDocument(page: Page, html: string, workFolder: string): Promise<void> {
  const htmlPath = join(workFolder, HTML_FILE_NAME);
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

async function withBrowser(
  run: (browser: Browser, workFolder: string) => Promise<void>,
): Promise<void> {
  const workFolder = mkdtempSync(join(tmpdir(), 'natal-colorido-print-'));
  try {
    const browser = await chromium.launch({ channel: BROWSER_CHANNEL });
    try {
      await run(browser, workFolder);
    } finally {
      await browser.close();
    }
  } finally {
    rmSync(workFolder, { force: true, recursive: true });
  }
}

type CapturedImage = { html: string; pixelRatio: number; pngPath: string; viewport: ImageViewport };

type ImageViewport = { height: number; width: number };

type PrintedDocument = { html: string; pdfPath: string };
