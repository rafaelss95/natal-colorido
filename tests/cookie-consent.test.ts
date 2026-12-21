import { expect, test } from 'vitest';
import {
  CookieChoice,
  cookieBannerScript,
  cookieChoiceFrom,
  COOKIE_CHOICE_STORAGE_KEY,
  isCookieChoiceAccepted,
} from '#source/cookie-consent';
import { copy, privacyLinksText } from '#source/copy';
import { CLICK_RETENTION_IN_DAYS } from '#source/purchase';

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

test('the banner checks for both saved choices on every page', () => {
  const script = cookieBannerScript();
  expect(script).toContain(COOKIE_CHOICE_STORAGE_KEY);
  expect(script).toContain(CookieChoice.ACCEPTED);
  expect(script).toContain(CookieChoice.REFUSED);
  expect(script).toContain('banner.hidden');
});

const visibleConsentKeys = [
  'cookieAcceptLabel',
  'cookieBannerPixelText',
  'cookieBannerReassurance',
  'cookieBannerText',
  'cookieBannerTitle',
  'cookieRefuseLabel',
  'privacyBackLabel',
  'privacyDescription',
  'privacyDeviceText',
  'privacyDeviceTitle',
  'privacyIntro',
  'privacyLink',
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
  'privacyVisitsText',
  'privacyVisitsTitle',
] as const;

test('the privacy and cookie text names no company', () => {
  const visible = [
    ...visibleConsentKeys.map((key) => copy.text[key]),
    privacyLinksText(CLICK_RETENTION_IN_DAYS),
  ]
    .join('\n')
    .toLowerCase();
  for (const name of companyNames) {
    expect(visible).not.toContain(name);
  }
  expect(visible).not.toContain('http');
  expect(visible).not.toContain('pendente');
});
