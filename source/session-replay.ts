export const sessionReplay: SessionReplay = {
  apiHost: "https://us.i.posthog.com",
  projectKey: "phc_nMGsWto9B4ytp6hiiLKtbrTUgFwqMUsvHtH9WS5q5mgK",
};

export function isSessionReplayActive(replay: SessionReplay, isProduction: boolean): boolean {
  return replay.projectKey != null && isProduction;
}

export function sessionReplayOptions(replay: SessionReplay, isProduction: boolean): string | null {
  if (!isSessionReplayActive(replay, isProduction)) {
    return null;
  }
  return JSON.stringify(replay);
}

export type SessionReplay = {
  apiHost: string;
  projectKey: string | null;
};
