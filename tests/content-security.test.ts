import { expect, test } from 'vitest';
import {
  contentSecurityDirectives,
  contentSecurityDirectivesFor,
  scriptSources,
  scriptSourcesFor,
} from '#source/content-security';

test('the policy keeps everything on the site and lets only the analytics hosts in', () => {
  expect(contentSecurityDirectives).toContain("default-src 'self'");
  expect(contentSecurityDirectives).toContain("object-src 'none'");
  expect(scriptSources).toEqual([
    "'self'",
    'https://static.cloudflareinsights.com',
    'https://us-assets.i.posthog.com',
  ]);
  expect(contentSecurityDirectives.join('\n')).not.toContain('facebook');
});

test('meta hosts join the policy only while the pixel switch is on', () => {
  expect(contentSecurityDirectivesFor(false)).toEqual(contentSecurityDirectives);
  expect(scriptSourcesFor(false)).toEqual(scriptSources);
  const openPolicy = contentSecurityDirectivesFor(true).join('\n');
  expect(scriptSourcesFor(true)).toContain('https://connect.facebook.net');
  expect(openPolicy).toContain(
    "connect-src 'self' https://cloudflareinsights.com https://us-assets.i.posthog.com https://us.i.posthog.com https://connect.facebook.net https://www.facebook.com https://1c-e0e78bd7d7fd408d87142c500d5b8890.ecs.us-west-1.on.aws https://vwdb33u4tj1q.cloud.run",
  );
  expect(openPolicy).toContain("form-action 'self' https://www.facebook.com");
  expect(openPolicy).toContain("frame-src 'self' https://www.facebook.com");
  expect(openPolicy).toContain("img-src 'self' data: https://www.facebook.com");
  expect(openPolicy).not.toContain('instagram.com');
  expect(openPolicy).not.toContain('conversionsapigateway.com');
  const closedPolicy = contentSecurityDirectivesFor(false).join('\n');
  expect(closedPolicy).toContain("form-action 'self'");
  expect(closedPolicy).toContain("frame-src 'self'");
  expect(closedPolicy).not.toContain('facebook');
  expect(closedPolicy).not.toContain('on.aws');
  expect(closedPolicy).not.toContain('cloud.run');
});
