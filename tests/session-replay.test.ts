import { expect, test } from 'vitest';
import {
  isSessionReplayActive,
  sessionIdentifierAt,
  sessionReplayOf,
  sessionReplayOptions,
} from '#source/session-replay';

const HEXADECIMAL_RADIX = 16;
const RANDOM_IDENTIFIER = 'b2f8c1d0-1a2b-4c3d-8e4f-5a6b7c8d9e0f';
const TIME_DIGIT_COUNT = 12;
const replay = { apiHost: 'https://replay.example', projectKey: 'winter-key' } as const;
const SESSION_START = new Date('2026-12-16T19:00:21.355Z');
const VERSION_SEVEN_PATTERN = /^[\da-f]{8}-[\da-f]{4}-7[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/u;

test('only production with a project key records sessions', () => {
  expect(sessionReplayOptions(replay, true)).toBe(
    '{"apiHost":"https://replay.example","projectKey":"winter-key"}',
  );
  expect(sessionReplayOptions(replay, false)).toBeNull();
  expect(sessionReplayOptions({ ...replay, projectKey: null }, true)).toBeNull();
  expect(isSessionReplayActive(replay, true)).toBe(true);
  expect(isSessionReplayActive({ ...replay, projectKey: null }, true)).toBe(false);
});

test('a session id is a UUID version 7 that starts at the given time and keeps the random part', () => {
  const identifier = sessionIdentifierAt(SESSION_START.getTime(), RANDOM_IDENTIFIER);
  expect(identifier).toBe('01a2803a-1aeb-7c3d-8e4f-5a6b7c8d9e0f');
  expect(identifier).toMatch(VERSION_SEVEN_PATTERN);
  const time = identifier.replaceAll('-', '').slice(0, TIME_DIGIT_COUNT);
  expect(Number.parseInt(time, HEXADECIMAL_RADIX)).toBe(SESSION_START.getTime());
});

test('a session id from a random UUID is a valid UUID version 7', () => {
  expect(sessionIdentifierAt(Date.now(), crypto.randomUUID())).toMatch(VERSION_SEVEN_PATTERN);
  expect(sessionIdentifierAt(0, crypto.randomUUID())).toMatch(/^00000000-0000-7/u);
});

test('the replay options of the page are read back, and options without a host read as none', () => {
  expect(sessionReplayOf(JSON.stringify(replay))).toEqual(replay);
  expect(sessionReplayOf(JSON.stringify({ apiHost: replay.apiHost }))).toEqual({
    apiHost: replay.apiHost,
    projectKey: null,
  });
  expect(sessionReplayOf('{}')).toBeNull();
});
