import type { PostHog } from 'posthog-js';
import type { CheckoutClickProperties } from '#source/checkout-click';
import type { BrowserReading } from '#source/event-context';
import type { SessionReplay } from '#source/session-replay';
import { listenToCheckoutClicks } from '#scripts/checkout-click';
import {
  CHECKOUT_CLICKED_EVENT_NAME,
  earlyCheckoutClickBeacon,
  withoutPrivateCheckoutDetails,
} from '#source/checkout-click';
import {
  cookieChoiceFrom,
  COOKIE_CHOICE_STORAGE_KEY,
  isCookieChoiceAccepted,
} from '#source/cookie-consent';
import { eventContext } from '#source/event-context';
import { sessionIdentifierAt } from '#source/session-replay';

const IDLE_FALLBACK_DELAY_IN_MILLISECONDS = 2000;
const replay = savedReplay();
let hasStarted = false;
let sessionIdentifier: string | null = null;
let startedClient: PostHog | null = null;
let visitorIdentifier: string | null = null;

function sendCheckoutClick(properties: CheckoutClickProperties): void {
  if (replay?.projectKey == null || !isRecordingAllowed()) {
    return;
  }
  if (startedClient != null) {
    startedClient.capture(CHECKOUT_CLICKED_EVENT_NAME, properties, {
      send_instantly: true,
      transport: 'sendBeacon',
    });
    return;
  }
  const { address, body } = earlyCheckoutClickBeacon({
    apiHost: replay.apiHost,
    context: eventContext(browserReading()),
    eventIdentifier: crypto.randomUUID(),
    projectKey: replay.projectKey,
    properties,
    sessionIdentifier: session(),
    timestamp: new Date().toISOString(),
    visitorIdentifier: visitor(),
  });
  navigator.sendBeacon(address, new Blob([body], { type: 'text/plain' }));
}

export function startSessionReplay(): void {
  if (hasStarted || replay == null) {
    return;
  }
  hasStarted = true;
  const start = (): void => {
    void startRecording(replay);
  };
  if (document.readyState === 'complete') {
    startWhenIdle(start);
    return;
  }
  globalThis.addEventListener(
    'load',
    () => {
      startWhenIdle(start);
    },
    { once: true },
  );
}

async function startRecording({ apiHost, projectKey }: SessionReplay): Promise<void> {
  if (!isRecordingAllowed() || projectKey == null) {
    hasStarted = false;
    return;
  }
  const { default: posthog } = await import('posthog-js');
  if (!isRecordingAllowed()) {
    hasStarted = false;
    return;
  }
  posthog.init(projectKey, {
    api_host: apiHost,
    before_send: withoutPrivateCheckoutDetails,
    bootstrap: { distinctID: visitor(), sessionID: session() },
    defaults: '2026-08-30',
    disable_surveys: true,
    persistence: 'memory',
    person_profiles: 'never',
  });
  startedClient = posthog;
}

function browserReading(): BrowserReading {
  const { userAgentData, vendor } = navigator as NavigatorHints;
  return {
    devicePixelRatio: globalThis.devicePixelRatio,
    host: location.host,
    isBrave: 'brave' in navigator,
    language: navigator.language,
    pathname: location.pathname,
    screenHeight: screen.height,
    screenWidth: screen.width,
    timeZone: new Intl.DateTimeFormat().resolvedOptions().timeZone,
    touchPointCount: navigator.maxTouchPoints,
    userAgent: navigator.userAgent,
    userAgentPlatform: userAgentData?.platform ?? '',
    vendor,
    viewportHeight: globalThis.innerHeight,
    viewportWidth: globalThis.innerWidth,
  };
}

function isRecordingAllowed(): boolean {
  try {
    return isCookieChoiceAccepted(
      cookieChoiceFrom(localStorage.getItem(COOKIE_CHOICE_STORAGE_KEY)),
    );
  } catch {
    return false;
  }
}

function savedReplay(): SessionReplay | null {
  const optionsText = document.querySelector<HTMLElement>('[data-part="session-replay"]')?.dataset
    .options;
  return optionsText == null ? null : (JSON.parse(optionsText) as SessionReplay);
}

function session(): string {
  sessionIdentifier ??= sessionIdentifierAt(Date.now(), crypto.randomUUID());
  return sessionIdentifier;
}

function startWhenIdle(start: () => void): void {
  if ('requestIdleCallback' in globalThis) {
    globalThis.requestIdleCallback(start);
    return;
  }
  globalThis.setTimeout(start, IDLE_FALLBACK_DELAY_IN_MILLISECONDS);
}

function visitor(): string {
  visitorIdentifier ??= crypto.randomUUID();
  return visitorIdentifier;
}

if (replay != null) {
  listenToCheckoutClicks(sendCheckoutClick);
}

type ClientHints = { platform: string };

type NavigatorHints = { userAgentData?: ClientHints | null; vendor: string };
