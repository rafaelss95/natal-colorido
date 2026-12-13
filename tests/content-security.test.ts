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
  expect(openPolicy).toContain('https://connect.facebook.net');
  expect(openPolicy).toContain('https://www.facebook.com');
  expect(contentSecurityDirectivesFor(false).join('\n')).not.toContain('facebook');
});
