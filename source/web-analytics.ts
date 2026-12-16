export const WEB_ANALYTICS_TOKEN: string | null = '0da3b407701a4cba98c35137fe8b5025';

export function webAnalyticsBeacon(token: string | null, isProduction: boolean): string | null {
  if (token == null || !isProduction) {
    return null;
  }
  return JSON.stringify({ token });
}
