import { expect, test } from 'vitest';
import {
  CookieChoice,
  COOKIE_CHOICE_STORAGE_KEY,
  COOKIE_REFUSED_EVENT_NAME,
} from '#source/cookie-consent';
import { isMetaPixelEnabled, metaPixelIdentifier, metaPixelScript } from '#source/meta-pixel';

const SAMPLE_IDENTIFIER = '123456789012345';

test('the meta pixel stays off unless the switch is on', () => {
  expect(isMetaPixelEnabled({})).toBe(false);
  expect(isMetaPixelEnabled({ META_PIXEL_ENABLED: '' })).toBe(false);
  expect(isMetaPixelEnabled({ META_PIXEL_ENABLED: 'on' })).toBe(true);
  expect(metaPixelIdentifier({ META_PIXEL_ID: SAMPLE_IDENTIFIER })).toBeNull();
  expect(
    metaPixelIdentifier({ META_PIXEL_ENABLED: '', META_PIXEL_ID: SAMPLE_IDENTIFIER }),
  ).toBeNull();
});

test('the page view script reads a numeric id and ignores anything else', () => {
  const enabled = { META_PIXEL_ENABLED: 'on' };
  expect(metaPixelIdentifier(enabled)).toBeNull();
  expect(metaPixelIdentifier({ ...enabled, META_PIXEL_ID: '' })).toBeNull();
  expect(metaPixelIdentifier({ ...enabled, META_PIXEL_ID: 'not-a-number' })).toBeNull();
  expect(metaPixelIdentifier({ ...enabled, META_PIXEL_ID: SAMPLE_IDENTIFIER })).toBe(
    SAMPLE_IDENTIFIER,
  );
  const script = metaPixelScript(SAMPLE_IDENTIFIER);
  expect(script).toContain('https://connect.facebook.net/en_US/fbevents.js');
  expect(script).toContain(`fbq('init',${JSON.stringify(SAMPLE_IDENTIFIER)})`);
  expect(script).toContain(COOKIE_CHOICE_STORAGE_KEY);
  expect(script).toContain(CookieChoice.REFUSED);
  expect(script).toContain(COOKIE_REFUSED_EVENT_NAME);
  expect(script).toContain("fbq('consent', 'revoke')");
  expect(script).toContain('fbq.queue.length = 0');
  expect(script).not.toContain(CookieChoice.ACCEPTED);
  const refusedCheck = `if (readChoice() === ${JSON.stringify(CookieChoice.REFUSED)}) return;`;
  expect(script.indexOf(refusedCheck)).toBeGreaterThan(-1);
  expect(script.indexOf(refusedCheck)).toBeLessThan(script.indexOf('\n  start();\n'));
});

test('a refusal before the page is ready keeps the shop events from starting', () => {
  expect(metaPixelScript(SAMPLE_IDENTIFIER)).toContain(
    'if (isHalted || shopElement() == null) return;',
  );
});
