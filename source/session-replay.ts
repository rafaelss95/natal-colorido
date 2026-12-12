export const sessionReplay: SessionReplay = {
  apiHost: "https://us.i.posthog.com",
  projectKey: null,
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
