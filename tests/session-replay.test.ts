import { expect, test } from 'vitest';
import { isSessionReplayActive, sessionReplayOptions } from '#source/session-replay.ts';

const replay = { apiHost: 'https://replay.example', projectKey: 'winter-key' } as const;

test('only production with a project key records sessions', () => {
  expect(sessionReplayOptions(replay, true)).toBe(
    '{"apiHost":"https://replay.example","projectKey":"winter-key"}',
  );
  expect(sessionReplayOptions(replay, false)).toBeNull();
  expect(sessionReplayOptions({ ...replay, projectKey: null }, true)).toBeNull();
  expect(isSessionReplayActive(replay, true)).toBe(true);
  expect(isSessionReplayActive({ ...replay, projectKey: null }, true)).toBe(false);
});
