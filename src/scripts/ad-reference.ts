import { finishes } from '#scripts/promise-outcome';
import { textAt } from '#source/json-values';

const REFERENCE_PATTERN = /^[0-9a-f]{32}$/u;

async function registerClick(): Promise<void> {
  const oppref = new URLSearchParams(globalThis.location.search).get('oppref');
  const shop = document.querySelector<HTMLElement>('[data-part="scroll-root"]');
  if (
    oppref == null ||
    oppref.length === 0 ||
    globalThis.location.origin !== shop?.dataset.shopOrigin
  ) {
    return;
  }
  const response = await fetch('/ads/click', {
    body: JSON.stringify({ consent: true, oppref }),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
    redirect: 'error',
  });
  if (!response.ok) {
    return;
  }
  const answer: unknown = await response.json();
  const sck = textAt(answer, ['sck']);
  if (sck == null || !REFERENCE_PATTERN.test(sck)) {
    return;
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-part="buy-button"]')) {
    const target = new URL(link.href);
    if (target.origin !== shop.dataset.checkoutOrigin) {
      continue;
    }
    target.searchParams.set('sck', sck);
    link.href = target.href;
  }
}

export function trackClick(): void {
  void finishes(registerClick());
}
