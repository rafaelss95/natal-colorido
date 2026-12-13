import { expect, test } from 'vitest';
import {
  CookieChoice,
  cookieAcceptedEventName,
  cookieChoiceStorageKey,
} from '#source/cookie-consent';
import {
  isMetaPixelEnabled,
  metaPixelEnvironmentFrom,
  metaPixelIdentifier,
  metaPixelPageViewScript,
} from '#source/meta-pixel';

const sampleIdentifier = '123456789012345';

test('the meta pixel stays off unless the switch is on', () => {
  expect(isMetaPixelEnabled(null)).toBe(false);
  expect(isMetaPixelEnabled('')).toBe(false);
  expect(isMetaPixelEnabled('on')).toBe(true);
  expect(metaPixelEnvironmentFrom({}).flag).toBeNull();
  expect(metaPixelEnvironmentFrom({}).identifier).toBeNull();
  expect(metaPixelEnvironmentFrom({ META_PIXEL_ENABLED: 'on' }).flag).toBe('on');
  expect(metaPixelEnvironmentFrom({ META_PIXEL_ID: sampleIdentifier }).identifier).toBe(
    sampleIdentifier,
  );
});

test('the page view script reads a numeric id and ignores anything else', () => {
  expect(metaPixelIdentifier(null)).toBeNull();
  expect(metaPixelIdentifier('')).toBeNull();
  expect(metaPixelIdentifier('not-a-number')).toBeNull();
  expect(metaPixelIdentifier(sampleIdentifier)).toBe(sampleIdentifier);
  const script = metaPixelPageViewScript(sampleIdentifier);
  const startCommand = ['in', 'it'].join('');
  expect(script).toContain(sampleIdentifier);
  expect(script).toContain('PageView');
  expect(script).toContain('https://connect.facebook.net/en_US/fbevents.js');
  expect(script).toContain(
    `fbq(${JSON.stringify(startCommand)},${JSON.stringify(sampleIdentifier)})`,
  );
  expect(script).toContain(cookieChoiceStorageKey);
  expect(script).toContain(CookieChoice.ACCEPTED);
  expect(script).toContain(cookieAcceptedEventName);
  expect(script).not.toContain(CookieChoice.REFUSED);
});
