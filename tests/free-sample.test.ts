import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { FREE_SAMPLE_PATH } from '#source/free-sample';

test('the server sends the free sheet as a download', () => {
  const headers = readFileSync('public/_headers', 'utf8');
  expect(headers).toContain(`\n${FREE_SAMPLE_PATH}\n  Content-Disposition: attachment;`);
});
