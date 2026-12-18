import { expect, test } from 'vitest';
import { screenshotReport } from '#source/screenshot-report';

test('the report shows each changed section before and after', () => {
  const report = screenshotReport({
    afterRef: 'new',
    beforeRef: 'old',
    paths: ['tests/browser/screenshots/phone/light-hero.png'],
    repository: 'owner/store',
  });
  expect(report).toContain(
    '| phone, light-hero | <img alt="phone, light-hero, before" src="https://raw.githubusercontent.com/owner/store/old/tests/browser/screenshots/phone/light-hero.png" width="360"> |',
  );
  expect(report).toContain('/owner/store/new/tests/browser/screenshots/phone/light-hero.png');
});

test('a branch that keeps every look has no report', () => {
  expect(
    screenshotReport({ afterRef: 'new', beforeRef: 'old', paths: [], repository: 'owner/store' }),
  ).toBeNull();
});
