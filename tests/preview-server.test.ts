import { expect, test } from 'vitest';
import { isAddressAnswering } from '#source/preview-server';

const QUICK_ATTEMPT_COUNT = 2;
const QUICK_DELAY_IN_MILLISECONDS = 10;
const CLOSED_PORT_NUMBER = 9;

test('an address that answers is ready', async () => {
  const isReady = await isAddressAnswering(
    'data:text/plain,ok',
    QUICK_ATTEMPT_COUNT,
    QUICK_DELAY_IN_MILLISECONDS,
  );
  expect(isReady).toBe(true);
});

test('an address that never answers is not ready', async () => {
  const isReady = await isAddressAnswering(
    `http://localhost:${String(CLOSED_PORT_NUMBER)}/`,
    QUICK_ATTEMPT_COUNT,
    QUICK_DELAY_IN_MILLISECONDS,
  );
  expect(isReady).toBe(false);
});
