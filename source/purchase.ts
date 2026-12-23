import { CHECKOUT_URL } from '#source/checkout-link';
import { isRecord, jsonValue, numberAt, textAt, valueAt } from '#source/json-values';
import { siteAddress } from '#source/site-address';
import { productionUrl } from '#source/site-url';

const BYTE_PATTERN = /../gu;
const SIGNATURE_PATTERN = /^[a-f0-9]{40}$/iu;
const ORIGIN = productionUrl(siteAddress);
const PRODUCT_ID = '88c4d930-f673-11f1-9e79-3786c508b002';
const ADDRESS = 'https://bzr.openai.com/v1/events?pid=UwhvHNs7quitZA5JM36CUr';
const SECONDS_PER_DAY_COUNT = 86_400;
export const CLICK_RETENTION_IN_DAYS = 30;
const RETENTION_IN_SECONDS = CLICK_RETENTION_IN_DAYS * SECONDS_PER_DAY_COUNT;
const MAXIMUM_REFERENCE_LENGTH = 2048;
const HEXADECIMAL_BASE_NUMBER = 16;
const REFERENCE_PATTERN = /^[0-9a-f]{32}$/u;
const ZONED_DATE_PATTERN = /(?:Z|[+-]\d\d:\d\d)$/u;
const encoder = new TextEncoder();

enum Status {
  BUSY = 503,
  DENIED = 403,
  FAILED = 502,
  INVALID = 400,
  METHOD = 405,
  OK = 204,
  UNAUTHORIZED = 401,
}

function reply(status: Status): Response {
  return new Response(null, { status });
}

async function saveClick(request: Request, environment: ReadyEnvironment): Promise<Response> {
  const isJson = request.headers.get('Content-Type')?.startsWith('application/json') ?? false;
  if (request.headers.get('Origin') !== ORIGIN || !isJson) {
    return reply(Status.DENIED);
  }
  const oppref = consentedReference(await request.text());
  if (oppref == null) {
    return reply(Status.INVALID);
  }
  const sck = crypto.randomUUID().replaceAll('-', '');
  await environment.CLICKS.put(sck, oppref, { expirationTtl: RETENTION_IN_SECONDS });
  return Response.json({ sck }, { headers: { 'Cache-Control': 'no-store' } });
}

async function verify(body: ArrayBuffer, signature: string, token: string): Promise<boolean> {
  if (!SIGNATURE_PATTERN.test(signature)) {
    return false;
  }
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(token),
    { hash: 'SHA-1', name: 'HMAC' },
    false,
    ['verify'],
  );
  const bytes = Uint8Array.from(signature.match(BYTE_PATTERN) ?? [], (pair) =>
    Number.parseInt(pair, HEXADECIMAL_BASE_NUMBER),
  );
  return crypto.subtle.verify('HMAC', key, bytes, body);
}

function approvalTime(approvedDate: string | null): number {
  return approvedDate != null && ZONED_DATE_PATTERN.test(approvedDate)
    ? Date.parse(approvedDate)
    : Date.now();
}

async function forward(order: Order, environment: ReadyEnvironment): Promise<Response> {
  const { amount, approvedDate, orderId, reference } = order;
  if (reference == null || !REFERENCE_PATTERN.test(reference)) {
    return reply(Status.OK);
  } else if (orderId == null || amount == null || !isChargedInReais(order)) {
    return reply(Status.INVALID);
  }
  const id = `kiwify_${orderId}`;
  if ((await environment.CLICKS.get(id)) != null) {
    return reply(Status.OK);
  }
  const oppref = await environment.CLICKS.get(reference);
  if (oppref == null || oppref.length === 0) {
    return reply(Status.OK);
  }
  const event = {
    action_source: 'web',
    data: { amount, currency: 'BRL', type: 'contents' },
    id,
    oppref,
    source_url: CHECKOUT_URL,
    timestamp_ms: approvalTime(approvedDate),
    type: 'order_created',
  };
  const result = await fetch(ADDRESS, {
    body: JSON.stringify({ events: [event] }),
    headers: { Authorization: `Bearer ${environment.ADS_KEY}`, 'Content-Type': 'application/json' },
    method: 'POST',
    redirect: 'error',
  });
  if (!result.ok) {
    return reply(Status.FAILED);
  }
  await environment.CLICKS.put(id, 'sent', { expirationTtl: RETENTION_IN_SECONDS });
  return reply(Status.OK);
}

export async function purchase(
  request: Request,
  environment: PurchaseEnvironment,
): Promise<Response> {
  const url = new URL(request.url);
  const ready = readyEnvironment(environment);
  if (request.method !== 'POST') {
    return reply(Status.METHOD);
  } else if (ready == null) {
    return reply(Status.BUSY);
  } else if (url.pathname === '/ads/click') {
    return saveClick(request, ready);
  }
  const body = await request.arrayBuffer();
  if (!(await verify(body, url.searchParams.get('signature') ?? '', ready.KIWIFY_TOKEN))) {
    return reply(Status.UNAUTHORIZED);
  }
  const order = orderOf(new TextDecoder().decode(body));
  if (order == null) {
    return reply(Status.INVALID);
  } else if (!order.isPaidBook) {
    return reply(Status.OK);
  }
  return forward(order, ready);
}

function consentedReference(text: string): string | null {
  const click = jsonValue(text);
  const oppref = textAt(click, ['oppref']);
  if (valueAt(click, ['consent']) !== true || oppref == null) {
    return null;
  }
  return oppref.length === 0 || oppref.length > MAXIMUM_REFERENCE_LENGTH ? null : oppref;
}

function hasText(text?: string): text is string {
  return text != null && text.length > 0;
}

function isChargedInReais({ amount, currency }: Order): boolean {
  return amount != null && Number.isSafeInteger(amount) && amount > 0 && currency === 'BRL';
}

function orderOf(text: string): Order | null {
  const order = jsonValue(text);
  if (!isRecord(order)) {
    return null;
  }
  const isPaid =
    textAt(order, ['webhook_event_type']) === 'order_approved' &&
    textAt(order, ['order_status']) === 'paid';
  return {
    amount: numberAt(order, ['Commissions', 'charge_amount']),
    approvedDate: textAt(order, ['approved_date']),
    currency: textAt(order, ['Commissions', 'currency']),
    isPaidBook: isPaid && textAt(order, ['Product', 'product_id']) === PRODUCT_ID,
    orderId: textAt(order, ['order_id']),
    reference: textAt(order, ['TrackingParameters', 'sck']),
  };
}

function readyEnvironment({
  ADS_KEY,
  CLICKS,
  KIWIFY_TOKEN,
}: PurchaseEnvironment): ReadyEnvironment | null {
  if (CLICKS == null || !hasText(ADS_KEY) || !hasText(KIWIFY_TOKEN)) {
    return null;
  }
  return { ADS_KEY, CLICKS, KIWIFY_TOKEN };
}

type Order = {
  amount: number | null;
  approvedDate: string | null;
  currency: string | null;
  isPaidBook: boolean;
  orderId: string | null;
  reference: string | null;
};

export type PurchaseEnvironment = {
  ADS_KEY?: string;
  CLICKS?: StorageBinding;
  KIWIFY_TOKEN?: string;
};

type ReadyEnvironment = { ADS_KEY: string; CLICKS: StorageBinding; KIWIFY_TOKEN: string };

type StorageBinding = {
  get: (key: string) => Promise<string | null>;
  put: (key: string, value: string, options: StorageOptions) => Promise<void>;
};

type StorageOptions = { expirationTtl: number };
