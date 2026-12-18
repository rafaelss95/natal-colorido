export enum ScreenshotStatus {
  ADDED = 'added',
  CHANGED = 'changed',
  REMOVED = 'removed',
}

export const SAME_LOOK_TEXT = 'No section changes its look.';
const PICTURE_WIDTH_IN_PIXELS = 360;
const SCREENSHOT_FOLDER = 'tests/browser/screenshots/';

export function screenshotReport(report: ScreenshotReport): string | null {
  const { afterRef, beforeRef, changes, repository } = report;
  if (changes.length === 0) {
    return null;
  }
  const rows = changes.map(({ path, status }) => {
    const name = path
      .replace(SCREENSHOT_FOLDER, '')
      .replace(/\.png$/u, '')
      .replace('/', ', ');
    const before = picture(`${name}, before`, `${repository}/${beforeRef}/${path}`);
    const after = picture(`${name}, after`, `${repository}/${afterRef}/${path}`);
    const beforeCell = status === ScreenshotStatus.ADDED ? 'New' : before;
    const afterCell = status === ScreenshotStatus.REMOVED ? 'Removed' : after;
    return `| ${name} | ${beforeCell} | ${afterCell} |`;
  });
  return [
    '### Sections that change their look',
    '',
    'The screenshots are already updated on this branch. A section that should look the same as on `main` is a mistake to fix.',
    '',
    '| Section | Before | After |',
    '| ------- | ------ | ----- |',
    ...rows,
    '',
  ].join('\n');
}

function picture(label: string, address: string): string {
  return `<img alt="${label}" src="https://raw.githubusercontent.com/${address}" width="${String(PICTURE_WIDTH_IN_PIXELS)}">`;
}

export type ScreenshotChange = { path: string; status: ScreenshotStatus };

export type ScreenshotReport = {
  afterRef: string;
  beforeRef: string;
  changes: ReadonlyArray<ScreenshotChange>;
  repository: string;
};
