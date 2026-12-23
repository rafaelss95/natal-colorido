import { CAMPAIGN_STORAGE_KEY, campaignOf, checkoutLink } from '#source/checkout-link';

const VISIT_SEARCH = globalThis.location.search;
const SAVED_CAMPAIGN = readCampaign();
for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-part="buy-button"]')) {
  if (link.origin === globalThis.location.origin) {
    continue;
  }
  link.href = checkoutLink(link.href, VISIT_SEARCH, SAVED_CAMPAIGN);
}
const CAMPAIGN = campaignOf(VISIT_SEARCH, SAVED_CAMPAIGN);
if (CAMPAIGN.length > 0) {
  saveCampaign(CAMPAIGN);
}

function readCampaign(): string | null {
  try {
    return sessionStorage.getItem(CAMPAIGN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveCampaign(campaignSearch: string): boolean {
  try {
    sessionStorage.setItem(CAMPAIGN_STORAGE_KEY, campaignSearch);
    return true;
  } catch {
    return false;
  }
}
