import { expect, test } from 'vitest';
import {
  CookieChoice,
  COOKIE_CHOICE_STORAGE_KEY,
  COOKIE_REFUSED_EVENT_NAME,
} from '#source/cookie-consent';
import {
  isMetaPixelEnabled,
  metaPixelEnvironmentFrom,
  metaPixelIdentifier,
  metaPixelScript,
} from '#source/meta-pixel';

const SAMPLE_IDENTIFIER = '123456789012345';

test('the meta pixel stays off unless the switch is on', () => {
  expect(isMetaPixelEnabled(null)).toBe(false);
  expect(isMetaPixelEnabled('')).toBe(false);
  expect(isMetaPixelEnabled('on')).toBe(true);
  expect(metaPixelEnvironmentFrom({}).flag).toBeNull();
  expect(metaPixelEnvironmentFrom({}).identifier).toBeNull();
  expect(metaPixelEnvironmentFrom({ META_PIXEL_ENABLED: 'on' }).flag).toBe('on');
  expect(metaPixelEnvironmentFrom({ META_PIXEL_ID: SAMPLE_IDENTIFIER }).identifier).toBe(
    SAMPLE_IDENTIFIER,
  );
});

test('the page view script reads a numeric id and ignores anything else', () => {
  expect(metaPixelIdentifier(null)).toBeNull();
  expect(metaPixelIdentifier('')).toBeNull();
  expect(metaPixelIdentifier('not-a-number')).toBeNull();
  expect(metaPixelIdentifier(SAMPLE_IDENTIFIER)).toBe(SAMPLE_IDENTIFIER);
  const script = metaPixelScript(SAMPLE_IDENTIFIER);
  const startCommand = ['in', 'it'].join('');
  expect(script).toContain(SAMPLE_IDENTIFIER);
  expect(script).toContain('PageView');
  expect(script).toContain('https://connect.facebook.net/en_US/fbevents.js');
  expect(script).toContain(
    `fbq(${JSON.stringify(startCommand)},${JSON.stringify(SAMPLE_IDENTIFIER)})`,
  );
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

test('the store events go out only after the pixel starts and carry the product', () => {
  const script = metaPixelScript(SAMPLE_IDENTIFIER);
  const startIndex = script.indexOf('const start = ');
  expect(startIndex).toBeGreaterThan(-1);
  expect(script.indexOf('whenDocumentReady(trackStore);', startIndex)).toBeGreaterThan(startIndex);
  expect(script.match(/whenDocumentReady\(trackStore\);/gu)).toHaveLength(1);
  expect(script).toContain('if (hasStarted || isHalted) return;');
  expect(script).toContain('if (isHalted || storeElement() == null) return;');
  expect(script).toContain('if (isHalted) return;');
  expect(script).not.toMatch(/const \w+ = document\.querySelector\('\[data-price-phase\]'\);/u);
  for (const eventName of [
    'BuyButtonClick',
    'OpenSample',
    'ViewContent',
    'ViewOffer',
    'ViewSamples',
  ] as const) {
    expect(script).toContain(`'${eventName}'`);
  }
  expect(script).toContain('"content_ids":["natal-colorido"]');
  expect(script).toContain('"currency":"BRL"');
  expect(script).toContain('14.97');
  expect(script).toContain('29.9');
  expect(script).toContain('dataset.checkoutLocation');
  expect(script).not.toContain("'InitiateCheckout'");
});
