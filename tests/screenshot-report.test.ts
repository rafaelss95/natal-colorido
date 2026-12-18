import { expect, test } from 'vitest';
import { ScreenshotStatus, screenshotReport } from '#source/screenshot-report';

const SCREENSHOT_PATH = 'tests/browser/screenshots/phone/light-hero.png';
const refs = { afterRef: 'new', beforeRef: 'old', repository: 'owner/store' } as const;

function reportOf(status: ScreenshotStatus): string | null {
  return screenshotReport({ ...refs, changes: [{ path: SCREENSHOT_PATH, status }] });
}

test('the report shows a changed section before and after', () => {
  const report = reportOf(ScreenshotStatus.CHANGED);
  expect(report).toContain(
    `| phone, light-hero | <img alt="phone, light-hero, before" src="https://raw.githubusercontent.com/owner/store/old/${SCREENSHOT_PATH}" width="360"> |`,
  );
  expect(report).toContain(`/owner/store/new/${SCREENSHOT_PATH}`);
});

test('a new or removed section has no picture on the missing side', () => {
  expect(reportOf(ScreenshotStatus.ADDED)).toContain('| phone, light-hero | New | <img');
  expect(reportOf(ScreenshotStatus.REMOVED)).toContain('| Removed |');
});

test('a branch that keeps every look has no report', () => {
  expect(screenshotReport({ ...refs, changes: [] })).toBeNull();
});
