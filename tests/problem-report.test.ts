import { afterEach, expect, test, vi } from 'vitest';
import { reportProblems } from '#source/problem-report';

afterEach(() => {
  vi.restoreAllMocks();
});

test('no problem passes without printing', () => {
  const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
  expect(reportProblems([])).toBe(0);
  expect(write).not.toHaveBeenCalled();
});

test('each problem prints on its own line and fails', () => {
  const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
  expect(reportProblems(['grapes', 'pears'])).toBe(1);
  expect(write).toHaveBeenCalledWith('grapes\npears\n');
});
