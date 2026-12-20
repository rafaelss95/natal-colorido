export const WEB_ANALYTICS_TOKEN: string | null = '53ce8bd4ede2407eb2a78755252d9f04';

export function webAnalyticsBeacon(token: string | null, isProduction: boolean): string | null {
  if (token == null || !isProduction) {
    return null;
  }
  return JSON.stringify({ token });
}
