import type { APIContext } from 'astro';
import {
  META_PIXEL_EVENT_HOST,
  META_PIXEL_SCRIPT_HOST,
  metaPixelServerHosts,
} from '#source/meta-pixel';
import { sessionReplay } from '#source/session-replay';

const CLOUDFLARE_BEACON_HOST = 'https://static.cloudflareinsights.com';
const CLOUDFLARE_REPORT_HOST = 'https://cloudflareinsights.com';
const POSTHOG_ASSETS_HOST = 'https://us-assets.i.posthog.com';

export function contentSecurityDirectivesFor(
  isMetaPixelOn: boolean,
): ReadonlyArray<ContentSecurityDirective> {
  return [
    "base-uri 'self'",
    connectSource(isMetaPixelOn),
    "default-src 'self'",
    "font-src 'self'",
    formAction(isMetaPixelOn),
    frameSource(isMetaPixelOn),
    imageSource(isMetaPixelOn),
    "media-src 'self'",
    "object-src 'none'",
    "worker-src 'self' blob:",
  ];
}

export function scriptSourcesFor(isMetaPixelOn: boolean): ReadonlyArray<string> {
  const sources = ["'self'", CLOUDFLARE_BEACON_HOST, POSTHOG_ASSETS_HOST];
  if (!isMetaPixelOn) {
    return sources;
  }
  return [...sources, META_PIXEL_SCRIPT_HOST];
}

function formAction(isMetaPixelOn: boolean): `form-action${string}` {
  if (!isMetaPixelOn) {
    return "form-action 'self'";
  }
  return `form-action 'self' ${META_PIXEL_EVENT_HOST}`;
}

function frameSource(isMetaPixelOn: boolean): `frame-src${string}` {
  if (!isMetaPixelOn) {
    return "frame-src 'self'";
  }
  return `frame-src 'self' ${META_PIXEL_EVENT_HOST}`;
}

function connectSource(isMetaPixelOn: boolean): `connect-src${string}` {
  const hosts: string[] = [CLOUDFLARE_REPORT_HOST, POSTHOG_ASSETS_HOST, sessionReplay.apiHost];
  if (isMetaPixelOn) {
    hosts.push(META_PIXEL_SCRIPT_HOST, META_PIXEL_EVENT_HOST, ...metaPixelServerHosts);
  }
  return `connect-src 'self' ${hosts.join(' ')}`;
}

function imageSource(isMetaPixelOn: boolean): `img-src${string}` {
  if (!isMetaPixelOn) {
    return "img-src 'self' data:";
  }
  return `img-src 'self' data: ${META_PIXEL_EVENT_HOST}`;
}

type ContentSecurityDirective = Parameters<
  Exclude<APIContext['csp'], undefined>['insertDirective']
>[0];
