import {
  CHECKOUT_URL,
  checkoutLink,
  mergedVisitSearch,
  VISIT_PARAMETER_STORAGE_KEY,
} from '#source/checkout-link';

const checkoutHost = new URL(CHECKOUT_URL).host;
const visitSearch = mergedVisitSearch(readVisitSearch(), globalThis.location.search);
saveVisitSearch(visitSearch);
for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-part="buy-button"]')) {
  if (link.host !== checkoutHost) {
    continue;
  }
  link.href = checkoutLink(link.href, visitSearch);
}

function readVisitSearch(): string | null {
  try {
    return sessionStorage.getItem(VISIT_PARAMETER_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveVisitSearch(search: string): void {
  if (search.length === 0) {
    return;
  }
  try {
    sessionStorage.setItem(VISIT_PARAMETER_STORAGE_KEY, search);
  } catch {
    // A blocked store still leaves the parameters on the links for this page.
  }
}
