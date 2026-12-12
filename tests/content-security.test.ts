import { expect, test } from 'vitest';
import { contentSecurityDirectives, scriptSources } from '#source/content-security.ts';

test('the policy keeps everything on the site and lets only the analytics hosts in', () => {
  expect(contentSecurityDirectives).toContain("default-src 'self'");
  expect(contentSecurityDirectives).toContain("object-src 'none'");
  expect(scriptSources).toEqual([
    "'self'",
    'https://static.cloudflareinsights.com',
    'https://us-assets.i.posthog.com',
  ]);
});
