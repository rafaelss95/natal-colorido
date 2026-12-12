import { chromium } from '@playwright/test';
import lighthouse from 'lighthouse';
import phoneSettings from 'lighthouse/core/config/default-config.js';
import desktopSettings from 'lighthouse/core/config/desktop-config.js';
import { spawn } from 'node:child_process';
import {
  LighthouseCategory,
  lighthouseProblems,
  lighthouseSummary,
} from '#source/checks/lighthouse-rules.ts';
import { reportProblems } from '#source/checks/report.ts';

const DEBUGGING_PORT_NUMBER = 9333;
const PREVIEW_PORT_NUMBER = 4329;
const SERVER_ATTEMPT_COUNT = 60;
const SERVER_ATTEMPT_DELAY_IN_MILLISECONDS = 500;
const pageUrl = `http://localhost:${String(PREVIEW_PORT_NUMBER)}/`;
const presets = [
  { name: 'phone', settings: phoneSettings },
  { name: 'desktop', settings: desktopSettings },
] as const;
const astroPath = 'node_modules/astro/bin/astro.mjs';
const server = spawn(
  process.execPath,
  [astroPath, 'preview', '--port', String(PREVIEW_PORT_NUMBER)],
  { env: { ...process.env, ASTRO_PREVIEW_BACKGROUND: '0' }, stdio: 'ignore' },
);

async function isServerReady(): Promise<boolean> {
  for (let attempt = 0; attempt < SERVER_ATTEMPT_COUNT; attempt += 1) {
    const isReady = await fetch(pageUrl).then(
      (response) => response.ok,
      () => false,
    );
    if (isReady) {
      return true;
    }
    await new Promise((resolve) => {
      globalThis.setTimeout(resolve, SERVER_ATTEMPT_DELAY_IN_MILLISECONDS);
    });
  }
  return false;
}

async function scorePresets(): Promise<ReadonlyArray<string>> {
  const browser = await chromium.launch({
    args: [`--remote-debugging-port=${String(DEBUGGING_PORT_NUMBER)}`],
    channel: 'chromium',
  });
  const warmUpPage = await browser.newPage();
  await warmUpPage.goto(pageUrl, { waitUntil: 'load' });
  await warmUpPage.close();
  const problems: string[] = [];
  for (const { name, settings } of presets) {
    const result = await lighthouse(
      pageUrl,
      {
        logLevel: 'error',
        onlyCategories: Object.values(LighthouseCategory),
        output: 'json',
        port: DEBUGGING_PORT_NUMBER,
      },
      settings,
    );
    const scores = Object.fromEntries(
      Object.values(LighthouseCategory).map((category) => [
        category,
        result?.lhr.categories[category]?.score ?? null,
      ]),
    );
    process.stdout.write(`${lighthouseSummary(name, scores)}\n`);
    problems.push(...lighthouseProblems(name, scores));
  }
  await browser.close();
  return problems;
}

try {
  process.exitCode = (await isServerReady())
    ? reportProblems(await scorePresets())
    : reportProblems([`the preview server did not answer at ${pageUrl}`]);
} finally {
  server.kill();
}
