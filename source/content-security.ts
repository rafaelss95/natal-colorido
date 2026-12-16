import { META_PIXEL_EVENT_HOST, META_PIXEL_SCRIPT_HOST } from '#source/meta-pixel';

const CLOUDFLARE_BEACON_HOST = 'https://static.cloudflareinsights.com';
const CLOUDFLARE_REPORT_HOST = 'https://cloudflareinsights.com';
const POSTHOG_API_HOST = 'https://us.i.posthog.com';
const POSTHOG_ASSETS_HOST = 'https://us-assets.i.posthog.com';

export function contentSecurityDirectivesFor(isMetaPixelOn: boolean) {
  return [
    "base-uri 'self'",
    connectSource(isMetaPixelOn),
    "default-src 'self'",
    "font-src 'self'",
    "form-action 'self'",
    imageSource(isMetaPixelOn),
    "media-src 'self'",
    "object-src 'none'",
    "worker-src 'self' blob:",
  ] as const;
}

export function scriptSourcesFor(isMetaPixelOn: boolean): ReadonlyArray<string> {
  const sources = ["'self'", CLOUDFLARE_BEACON_HOST, POSTHOG_ASSETS_HOST];
  if (!isMetaPixelOn) {
    return sources;
  }
  return [...sources, META_PIXEL_SCRIPT_HOST];
}

export const contentSecurityDirectives = contentSecurityDirectivesFor(false);
export const scriptSources = scriptSourcesFor(false);

function connectSource(isMetaPixelOn: boolean): `connect-src${string}` {
  const hosts = [CLOUDFLARE_REPORT_HOST, POSTHOG_ASSETS_HOST, POSTHOG_API_HOST];
  if (isMetaPixelOn) {
    hosts.push(META_PIXEL_SCRIPT_HOST, META_PIXEL_EVENT_HOST);
  }
  return `connect-src 'self' ${hosts.join(' ')}`;
}

function imageSource(isMetaPixelOn: boolean): `img-src${string}` {
  if (!isMetaPixelOn) {
    return "img-src 'self' data:";
  }
  return `img-src 'self' data: ${META_PIXEL_EVENT_HOST}`;
}
