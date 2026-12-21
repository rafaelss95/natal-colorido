import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { freeSample } from '#source/free-sample';

test('the server sends the free sheet as a download', () => {
  const headers = readFileSync('public/_headers', 'utf8');
  expect(headers).toContain(`\n${freeSample.path}\n  Content-Disposition: attachment;`);
});
