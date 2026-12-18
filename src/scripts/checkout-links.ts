import { CAMPAIGN_STORAGE_KEY, campaignOf, checkoutLink } from '#source/checkout-link';

const visitSearch = globalThis.location.search;
const savedCampaign = readCampaign();
for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-part="buy-button"]')) {
  if (link.origin === globalThis.location.origin) {
    continue;
  }
  link.href = checkoutLink(link.href, visitSearch, savedCampaign);
}
const campaign = campaignOf(visitSearch, savedCampaign);
if (campaign.length > 0) {
  saveCampaign(campaign);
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
