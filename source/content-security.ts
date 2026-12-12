const cloudflareBeaconHost = 'https://static.cloudflareinsights.com';
const cloudflareReportHost = 'https://cloudflareinsights.com';
const posthogApiHost = 'https://us.i.posthog.com';
const posthogAssetsHost = 'https://us-assets.i.posthog.com';
export const contentSecurityDirectives = [
  "base-uri 'self'",
  `connect-src 'self' ${cloudflareReportHost} ${posthogAssetsHost} ${posthogApiHost}`,
  "default-src 'self'",
  "font-src 'self'",
  "form-action 'self'",
  "img-src 'self' data:",
  "media-src 'self'",
  "object-src 'none'",
  "worker-src 'self' blob:",
] as const;

export const scriptSources = ["'self'", cloudflareBeaconHost, posthogAssetsHost] as const;
