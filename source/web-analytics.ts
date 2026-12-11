export const webAnalyticsToken: string | null = null;

export function webAnalyticsBeacon(token: string | null, isProduction: boolean): string | null {
  if (token == null || !isProduction) {
    return null;
  }
  return JSON.stringify({ token });
}
