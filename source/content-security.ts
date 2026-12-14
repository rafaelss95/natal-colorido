import { metaPixelEventHost, metaPixelScriptHost } from '#source/meta-pixel';

const cloudflareBeaconHost = 'https://static.cloudflareinsights.com';
const cloudflareReportHost = 'https://cloudflareinsights.com';
const posthogApiHost = 'https://us.i.posthog.com';
const posthogAssetsHost = 'https://us-assets.i.posthog.com';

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
  const sources = ["'self'", cloudflareBeaconHost, posthogAssetsHost];
  if (!isMetaPixelOn) {
    return sources;
  }
  return [...sources, metaPixelScriptHost];
}

export const contentSecurityDirectives = contentSecurityDirectivesFor(false);
export const scriptSources = scriptSourcesFor(false);

function connectSource(isMetaPixelOn: boolean): `connect-src${string}` {
  const hosts = [cloudflareReportHost, posthogAssetsHost, posthogApiHost];
  if (isMetaPixelOn) {
    hosts.push(metaPixelScriptHost, metaPixelEventHost);
  }
  return `connect-src 'self' ${hosts.join(' ')}`;
}

function imageSource(isMetaPixelOn: boolean): `img-src${string}` {
  if (!isMetaPixelOn) {
    return "img-src 'self' data:";
  }
  return `img-src 'self' data: ${metaPixelEventHost}`;
}
