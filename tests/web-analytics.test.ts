import { expect, test } from "vitest";
import { webAnalyticsBeacon } from "#source/web-analytics.ts";

test("only production with a token sends visits to Web Analytics", () => {
  expect(webAnalyticsBeacon("winter-token", true)).toBe('{"token":"winter-token"}');
  expect(webAnalyticsBeacon("winter-token", false)).toBeNull();
  expect(webAnalyticsBeacon(null, true)).toBeNull();
});
