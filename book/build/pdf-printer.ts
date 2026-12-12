import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const BROWSER_CHANNEL = 'chromium';

export async function printDocuments(
  documents: ReadonlyArray<PrintedDocument>,
  workFolder: string,
): Promise<void> {
  const browser = await chromium.launch({ channel: BROWSER_CHANNEL });
  try {
    for (const { html, name, pdfPath } of documents) {
      const htmlPath = join(workFolder, `${name}.html`);
      writeFileSync(htmlPath, html);
      const page = await browser.newPage();
      await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      await page.pdf({ path: pdfPath, preferCSSPageSize: true, printBackground: true });
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

type PrintedDocument = { html: string; name: string; pdfPath: string };
