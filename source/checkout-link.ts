export const CAMPAIGN_STORAGE_KEY = 'natal-colorido:campaign';
export const CHECKOUT_URL = 'https://pay.kiwify.com.br/ibYDVS3';
const SITE_SOURCE_NAME = 'site';
const SOURCE_PARAMETER_NAME = 'src';
const campaignParameterNames = [
  'src',
  'utm_campaign',
  'utm_content',
  'utm_medium',
  'utm_source',
  'utm_term',
] as const;
const clickParameterNames = ['fbclid', 'gclid'] as const;

export function campaignOf(visitSearch: string, savedCampaign: string | null): string {
  const campaign = filledParameters(visitSearch, campaignParameterNames).toString();
  if (campaign.length > 0) {
    return campaign;
  }
  return filledParameters(savedCampaign ?? '', campaignParameterNames).toString();
}

export function checkoutLink(
  checkoutUrl = CHECKOUT_URL,
  visitSearch = '',
  savedCampaign: string | null = null,
): string {
  const link = new URL(checkoutUrl);
  link.searchParams.set(SOURCE_PARAMETER_NAME, SITE_SOURCE_NAME);
  const campaign = new URLSearchParams(campaignOf(visitSearch, savedCampaign));
  const clicks = filledParameters(visitSearch, clickParameterNames);
  for (const parameters of [clicks, campaign]) {
    for (const [name, value] of parameters) {
      link.searchParams.set(name, value);
    }
  }
  return link.href;
}

function filledParameters(search: string, names: ReadonlyArray<string>): URLSearchParams {
  const parameters = new URLSearchParams(search);
  const filled = new URLSearchParams();
  for (const name of names) {
    const value = parameters.get(name);
    if (value == null || value.length === 0) {
      continue;
    }
    filled.set(name, value);
  }
  return filled;
}
