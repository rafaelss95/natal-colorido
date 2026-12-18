const SCREENSHOT_FOLDER = 'tests/browser/screenshots/';
const PICTURE_WIDTH_IN_PIXELS = 360;

export function screenshotReport(changes: ScreenshotChanges): string | null {
  const { afterRef, beforeRef, paths, repository } = changes;
  if (paths.length === 0) {
    return null;
  }
  const rows = paths.map((path) => {
    const name = screenshotName(path);
    const cells = [
      name,
      picture(`${name}, before`, repository, beforeRef, path),
      picture(`${name}, after`, repository, afterRef, path),
    ];
    return `| ${cells.join(' | ')} |`;
  });
  return [
    '### Sections that change their look',
    '',
    'The screenshots are already updated on this branch. A section that should look the same as on `main` does not belong here.',
    '',
    '| Section | Before | After |',
    '| ------- | ------ | ----- |',
    ...rows,
    '',
  ].join('\n');
}

function picture(label: string, repository: string, ref: string, path: string): string {
  const address = `https://raw.githubusercontent.com/${repository}/${ref}/${path}`;
  return `<img alt="${label}" src="${address}" width="${String(PICTURE_WIDTH_IN_PIXELS)}">`;
}

function screenshotName(path: string): string {
  return path
    .replace(SCREENSHOT_FOLDER, '')
    .replace(/\.png$/u, '')
    .replace('/', ', ');
}

export type ScreenshotChanges = {
  afterRef: string;
  beforeRef: string;
  paths: ReadonlyArray<string>;
  repository: string;
};
