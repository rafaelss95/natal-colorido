import { createHmac } from 'node:crypto';
import { expect, test, vi } from 'vitest';
import { purchase } from '#source/purchase';
import { siteAddress } from '#source/site-address';
import { productionUrl } from '#source/site-url';

const SHOP_ADDRESS = productionUrl(siteAddress);
const TOKEN = 'synthetic';
const PRODUCT_ID = '88c4d930-f673-11f1-9e79-3786c508b002';

function message(path: string, body: string): Request {
  return new Request(`${SHOP_ADDRESS}/ads/${path}`, {
    body,
    headers: { 'Content-Type': 'application/json', Origin: SHOP_ADDRESS },
    method: 'POST',
  });
}

function signed(body: string): Request {
  const signature = createHmac('sha1', TOKEN).update(body).digest('hex');
  return message(`kiwify?signature=${signature}`, body);
}

const entries = new Map<string, string>();
const environment = {
  ADS_KEY: 'fixture',
  CLICKS: {
    get: (key: string) => Promise.resolve(entries.get(key) ?? null),
    put: (key: string, value: string) => {
      entries.set(key, value);
      return Promise.resolve();
    },
  },
  KIWIFY_TOKEN: TOKEN,
};

test('only a signed approved purchase for a consenting click sends a conversion once', async () => {
  const send = vi.fn<typeof fetch>(() => Promise.resolve(new Response()));
  vi.stubGlobal('fetch', send);
  try {
    const denied = await purchase(message('click', '{}'), environment);
    expect(denied.ok).toBe(false);
    const click = await purchase(
      message('click', JSON.stringify({ consent: true, oppref: 'original' })),
      environment,
    );
    const tracking: unknown = await click.json();
    const order = {
      Commissions: { charge_amount: 1497, currency: 'BRL' },
      Product: { product_id: PRODUCT_ID },
      TrackingParameters: tracking,
      approved_date: new Date().toISOString(),
      order_id: 'example',
      order_status: 'paid',
      webhook_event_type: 'order_approved',
    };
    const body = JSON.stringify(order);
    const unsigned = await purchase(message('kiwify', body), environment);
    expect(unsigned.ok).toBe(false);
    for (const change of [
      { order_status: 'waiting_payment' },
      { Product: {} },
      { TrackingParameters: {} },
      { webhook_event_type: 'pix_created' },
    ]) {
      await purchase(signed(JSON.stringify({ ...order, ...change })), environment);
    }
    expect(send).not.toHaveBeenCalled();
    await purchase(signed(body), environment);
    await purchase(signed(body), environment);
    expect(send).toHaveBeenCalledOnce();
    const [[address, request] = []] = send.mock.calls;
    expect(address).toMatch(/bzr\.openai\.com/u);
    expect(request?.body).toContain('"oppref":"original"');
  } finally {
    vi.unstubAllGlobals();
  }
});
