import { expect, test } from 'vitest';
import {
  CookieChoice,
  cookieBannerScript,
  cookieChoiceFrom,
  cookieChoiceStorageKey,
  isCookieChoiceAccepted,
} from '#source/cookie-consent';
import { copy } from '#source/copy';

const companyNames = [
  'cakto',
  'cloudflare',
  'facebook',
  'google',
  'instagram',
  'kiwify',
  'meta',
  'posthog',
  'whatsapp',
];

test('a saved choice is accepted only when the visitor accepted', () => {
  expect(cookieChoiceFrom(null)).toBeNull();
  expect(cookieChoiceFrom('')).toBeNull();
  expect(cookieChoiceFrom('later')).toBeNull();
  expect(cookieChoiceFrom(CookieChoice.REFUSED)).toBe(CookieChoice.REFUSED);
  expect(cookieChoiceFrom(CookieChoice.ACCEPTED)).toBe(CookieChoice.ACCEPTED);
  expect(isCookieChoiceAccepted(null)).toBe(false);
  expect(isCookieChoiceAccepted(CookieChoice.REFUSED)).toBe(false);
  expect(isCookieChoiceAccepted(CookieChoice.ACCEPTED)).toBe(true);
});

test('the banner stays hidden after a choice and on pages that do not ask yet', () => {
  const script = cookieBannerScript();
  expect(script).toContain(cookieChoiceStorageKey);
  expect(script).toContain(CookieChoice.ACCEPTED);
  expect(script).toContain(CookieChoice.REFUSED);
  expect(script).toContain('promptsUntilChoice');
  expect(script).toContain('banner.hidden');
});

const visibleConsentKeys = [
  'cookieAcceptLabel',
  'cookieBannerPixelText',
  'cookieBannerText',
  'cookieBannerTitle',
  'cookieConfigureLabel',
  'cookieRefuseLabel',
  'privacyBackLabel',
  'privacyDescription',
  'privacyDeviceText',
  'privacyDeviceTitle',
  'privacyIntro',
  'privacyLink',
  'privacyLinksText',
  'privacyLinksTitle',
  'privacyMetaText',
  'privacyMetaTitle',
  'privacyPageTitle',
  'privacyPurchaseText',
  'privacyPurchaseTitle',
  'privacyRightsLead',
  'privacyRightsTitle',
  'privacySessionText',
  'privacySessionTitle',
  'privacyTitle',
  'privacyUpdated',
  'privacyVisitsText',
  'privacyVisitsTitle',
] as const;

test('the privacy and cookie text names no company', () => {
  const visible = visibleConsentKeys
    .map((key) => copy.text[key])
    .join('\n')
    .toLowerCase();
  for (const name of companyNames) {
    expect(visible).not.toContain(name);
  }
  expect(visible).not.toContain('http');
  expect(visible).not.toContain('pendente');
});
