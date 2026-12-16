import type { CaptureResult, Properties } from 'posthog-js';

export const checkoutClickedEventName = 'checkout_clicked';
const attributionParameterNames = ['utm_campaign', 'utm_content'] as const;
const keptPropertyNames = new Set<string>([
  'cta_location',
  'distinct_id',
  'token',
  'utm_campaign',
  'utm_content',
]);
const privatePropertyPattern =
  /braid|cid|clid|clkid|epik|fat_id|fbc|fbp|igshid|_kx|referr|set|url|utm/iu;

export function checkoutClickProperties(
  checkoutAddress: string,
  location: string,
): CheckoutClickProperties {
  const parameters = new URL(checkoutAddress).searchParams;
  const properties: Record<string, string> = { cta_location: location };
  for (const name of attributionParameterNames) {
    const value = parameters.get(name)?.trim() ?? '';
    if (value.length === 0) {
      continue;
    }
    properties[name] = value;
  }
  return properties;
}

export function withoutPrivateCheckoutDetails(event: CaptureResult): CaptureResult {
  if (event.event !== checkoutClickedEventName) {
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

function isKeptProperty(name: string): boolean {
  if (keptPropertyNames.has(name)) {
    return true;
  }
  return name.startsWith('$') && !privatePropertyPattern.test(name);
}

export type CheckoutClickProperties = Readonly<Record<string, string>>;
