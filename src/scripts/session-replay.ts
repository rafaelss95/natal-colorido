import type { PostHog } from 'posthog-js';
import type { CheckoutClickProperties } from '#source/checkout-click';
import type { SessionReplay } from '#source/session-replay';
import { listenToCheckoutClicks } from '#scripts/checkout-click';
import { checkoutClickedEventName, withoutPrivateCheckoutDetails } from '#source/checkout-click';
import {
  cookieChoiceFrom,
  cookieChoiceStorageKey,
  isCookieChoiceAccepted,
} from '#source/cookie-consent';

const IDLE_FALLBACK_DELAY_IN_MILLISECONDS = 2000;
let hasStarted = false;
let startedClient: PostHog | null = null;

function captureCheckoutClick(properties: CheckoutClickProperties): void {
  if (startedClient == null || !isRecordingAllowed()) {
    return;
  }
  startedClient.capture(checkoutClickedEventName, properties, {
    send_instantly: true,
    transport: 'sendBeacon',
  });
}

export function startSessionReplay(): void {
  if (hasStarted) {
    return;
  }
  const optionsText = document.querySelector<HTMLElement>('[data-part="session-replay"]')?.dataset
    .options;
  if (optionsText == null) {
    return;
  }
  hasStarted = true;
  const start = (): void => {
    void startRecording(optionsText);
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

async function startRecording(optionsText: string): Promise<void> {
  if (!isRecordingAllowed()) {
    hasStarted = false;
    return;
  }
  const { apiHost, projectKey } = JSON.parse(optionsText) as SessionReplay;
  if (projectKey == null) {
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
    defaults: '2026-08-30',
    disable_surveys: true,
    persistence: 'memory',
    person_profiles: 'never',
  });
  startedClient = posthog;
  listenToCheckoutClicks(captureCheckoutClick);
}

function isRecordingAllowed(): boolean {
  try {
    return isCookieChoiceAccepted(cookieChoiceFrom(localStorage.getItem(cookieChoiceStorageKey)));
  } catch {
    return false;
  }
}

function startWhenIdle(start: () => void): void {
  if ('requestIdleCallback' in globalThis) {
    globalThis.requestIdleCallback(start);
    return;
  }
  globalThis.setTimeout(start, IDLE_FALLBACK_DELAY_IN_MILLISECONDS);
}
