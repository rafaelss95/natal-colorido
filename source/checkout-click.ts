import type { CaptureResult, Properties } from 'posthog-js';
import type { EventContext } from '#source/event-context';

export const CHECKOUT_CLICKED_EVENT_NAME = 'checkout_clicked';
const CAPTURE_PATH = '/e/?compression=base64';
const attributionParameterNames = ['utm_campaign', 'utm_content'] as const;
const keptPropertyNames = new Set<string>([
  'checkout_location',
  'distinct_id',
  'token',
  'utm_campaign',
  'utm_content',
]);
const PRIVATE_PROPERTY_PATTERN =
  /braid|cid|clid|clkid|epik|fat_id|fbc|fbp|igshid|_kx|referr|set|url|utm/iu;

export function checkoutClickProperties(
  checkoutAddress: string,
  location: string,
): CheckoutClickProperties {
  const parameters = new URL(checkoutAddress).searchParams;
  const properties: Record<string, string> = { checkout_location: location };
  for (const name of attributionParameterNames) {
    const value = parameters.get(name)?.trim() ?? '';
    if (value.length === 0) {
      continue;
    }
    properties[name] = value;
  }
  return properties;
}

export function earlyCheckoutClickBeacon(click: EarlyCheckoutClick): CheckoutClickBeacon {
  const event = {
    event: CHECKOUT_CLICKED_EVENT_NAME,
    properties: {
      ...click.context,
      ...click.properties,
      $process_person_profile: false,
      $session_id: click.sessionIdentifier,
      distinct_id: click.visitorIdentifier,
      token: click.projectKey,
    },
    timestamp: click.timestamp,
    uuid: click.eventIdentifier,
  };
  return { address: `${click.apiHost}${CAPTURE_PATH}`, body: base64Text(JSON.stringify(event)) };
}

export function withoutPrivateCheckoutDetails(event: CaptureResult): CaptureResult {
  if (event.event !== CHECKOUT_CLICKED_EVENT_NAME) {
    return event;
  }
  const properties: Properties = {};
  for (const [name, value] of Object.entries(event.properties)) {
    if (!isKeptProperty(name)) {
      continue;
    }
    properties[name] = value;
  }
  const safeEvent: CaptureResult = { event: event.event, properties, uuid: event.uuid };
  if (event.timestamp != null) {
    safeEvent.timestamp = event.timestamp;
  }
  return safeEvent;
}

function base64Text(text: string): string {
  let binary = '';
  for (const byte of new TextEncoder().encode(text)) {
    binary += String.fromCodePoint(byte);
  }
  return btoa(binary);
}

function isKeptProperty(name: string): boolean {
  if (keptPropertyNames.has(name)) {
    return true;
  }
  return name.startsWith('$') && !PRIVATE_PROPERTY_PATTERN.test(name);
}

export type CheckoutClickBeacon = { address: string; body: string };

export type CheckoutClickProperties = Readonly<Record<string, string>>;

export type EarlyCheckoutClick = {
  apiHost: string;
  context: EventContext;
  eventIdentifier: string;
  projectKey: string;
  properties: CheckoutClickProperties;
  sessionIdentifier: string;
  timestamp: string;
  visitorIdentifier: string;
};
