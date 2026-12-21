import { CHECKOUT_URL } from '#source/checkout-link';
import { siteAddress } from '#source/site-address';
import { productionUrl } from '#source/site-url';

const origin = productionUrl(siteAddress);
const PRODUCT_ID = '88c4d930-f673-11f1-9e79-3786c508b002';
const ADDRESS = 'https://bzr.openai.com/v1/events?pid=UwhvHNs7quitZA5JM36CUr';
const SECONDS_PER_DAY_COUNT = 86_400;
export const CLICK_RETENTION_IN_DAYS = 30;
const RETENTION_IN_SECONDS = CLICK_RETENTION_IN_DAYS * SECONDS_PER_DAY_COUNT;
const MAXIMUM_REFERENCE_LENGTH = 2048;
const HEXADECIMAL_BASE_NUMBER = 16;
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

async function saveClick(request: Request, environment: PurchaseEnvironment): Promise<Response> {
  if (
    request.headers.get('Origin') !== origin ||
    !request.headers.get('Content-Type')?.startsWith('application/json')
  ) {
    return reply(Status.DENIED);
  }
  const click: Click | null = await request.json().catch(() => null);
  if (
    click?.consent !== true ||
    typeof click.oppref !== 'string' ||
    click.oppref.length === 0 ||
    click.oppref.length > MAXIMUM_REFERENCE_LENGTH
  ) {
    return reply(Status.INVALID);
  }
  const sck = crypto.randomUUID().replaceAll('-', '');
  await environment.CLICKS.put(sck, click.oppref, { expirationTtl: RETENTION_IN_SECONDS });
  return Response.json({ sck }, { headers: { 'Cache-Control': 'no-store' } });
}

async function verify(body: ArrayBuffer, signature: string, token: string): Promise<boolean> {
  if (!/^[a-f0-9]{40}$/iu.test(signature)) {
    return false;
  }
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(token),
    { hash: 'SHA-1', name: 'HMAC' },
    false,
    ['verify'],
  );
  const bytes = Uint8Array.from(signature.match(/../gu) ?? [], (pair) =>
    Number.parseInt(pair, HEXADECIMAL_BASE_NUMBER),
  );
  return crypto.subtle.verify('HMAC', key, bytes, body);
}

async function forward(order: Order, environment: PurchaseEnvironment): Promise<Response> {
  const reference = order.TrackingParameters?.sck;
  const amount = order.Commissions?.charge_amount;
  if (typeof reference !== 'string' || !/^[0-9a-f]{32}$/u.test(reference)) {
    return reply(Status.OK);
  } else if (
    !order.order_id ||
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    order.Commissions.currency !== 'BRL'
  ) {
    return reply(Status.INVALID);
  }
  const id = `kiwify_${order.order_id}`;
  if (await environment.CLICKS.get(id)) {
    return reply(Status.OK);
  }
  const oppref = await environment.CLICKS.get(reference);
  if (!oppref) {
    return reply(Status.OK);
  }
  const timestamp = /((Z)|[+-]\d\d:\d\d)$/u.test(order.approved_date)
    ? Date.parse(order.approved_date)
    : Date.now();
  const event = {
    action_source: 'web',
    data: { amount, currency: 'BRL', type: 'contents' },
    id,
    oppref,
    source_url: CHECKOUT_URL,
    timestamp_ms: timestamp,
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
  if (request.method !== 'POST') {
    return reply(Status.METHOD);
  } else if (!environment.CLICKS || !environment.KIWIFY_TOKEN || !environment.ADS_KEY) {
    return reply(Status.BUSY);
  } else if (url.pathname === '/ads/click') {
    return saveClick(request, environment);
  }
  const body = await request.arrayBuffer();
  if (!(await verify(body, url.searchParams.get('signature') ?? '', environment.KIWIFY_TOKEN))) {
    return reply(Status.UNAUTHORIZED);
  }
  let order: Order | null = null;
  try {
    order = JSON.parse(new TextDecoder().decode(body));
  } catch {
    return reply(Status.INVALID);
  }
  if (
    order?.webhook_event_type !== 'order_approved' ||
    order.order_status !== 'paid' ||
    order.Product?.product_id !== PRODUCT_ID
  ) {
    return reply(Status.OK);
  }
  return forward(order, environment);
}

type Click = { consent: boolean; oppref: string };
type Commission = { charge_amount: number; currency: string };
type Order = {
  Commissions: Commission;
  Product: Product;
  TrackingParameters: Tracking;
  approved_date: string;
  order_id: string;
  order_status: string;
  webhook_event_type: string;
};
type Product = { product_id: string };
export type PurchaseEnvironment = { ADS_KEY: string; CLICKS: StorageBinding; KIWIFY_TOKEN: string };
type StorageBinding = {
  get: (key: string) => Promise<string | null>;
  put: (key: string, value: string, options: StorageOptions) => Promise<void>;
};
type StorageOptions = { expirationTtl: number };
type Tracking = { sck: string };
