import { jsonValue, textAt } from '#source/json-values';

const HEXADECIMAL_RADIX = 16;
const RANDOM_PART_START_INDEX = 15;
const TIME_DIGIT_COUNT = 12;
const TIME_HIGH_DIGIT_COUNT = 8;
const VERSION_SEVEN_DIGIT = '7';
export const sessionReplay: SessionReplay = {
  apiHost: 'https://us.i.posthog.com',
  projectKey: 'phc_nMGsWto9B4ytp6hiiLKtbrTUgFwqMUsvHtH9WS5q5mgK',
};

export function sessionIdentifierAt(timeInMilliseconds: number, randomIdentifier: string): string {
  const time = timeInMilliseconds.toString(HEXADECIMAL_RADIX).padStart(TIME_DIGIT_COUNT, '0');
  return [
    time.slice(0, TIME_HIGH_DIGIT_COUNT),
    time.slice(TIME_HIGH_DIGIT_COUNT),
    `${VERSION_SEVEN_DIGIT}${randomIdentifier.slice(RANDOM_PART_START_INDEX)}`,
  ].join('-');
}

export function isSessionReplayActive(replay: SessionReplay, isProduction: boolean): boolean {
  return replay.projectKey != null && isProduction;
}

export function sessionReplayOptions(replay: SessionReplay, isProduction: boolean): string | null {
  if (!isSessionReplayActive(replay, isProduction)) {
    return null;
  }
  return JSON.stringify(replay);
}

export function sessionReplayOf(text: string): SessionReplay | null {
  const replay = jsonValue(text);
  const apiHost = textAt(replay, ['apiHost']);
  return apiHost == null ? null : { apiHost, projectKey: textAt(replay, ['projectKey']) };
}

export type SessionReplay = { apiHost: string; projectKey: string | null };
