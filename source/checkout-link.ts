export const CHECKOUT_URL = 'https://pay.kiwify.com.br/ibYDVS3';
const sourceParameterName = 'src';
const siteSourceName = 'site';
const visitParameterNames = [
  'fbclid',
  'gclid',
  'utm_campaign',
  'utm_content',
  'utm_medium',
  'utm_source',
  'utm_term',
] as const;

export function buyHref(checkoutUrl: string): string {
  return checkoutLink(checkoutUrl, '');
}

export function checkoutLink(checkoutUrl: string, visitSearch: string): string {
  const link = new URL(checkoutUrl);
  const visitParameters = new URLSearchParams(visitSearch);
  link.searchParams.set(sourceParameterName, siteSourceName);
  for (const name of visitParameterNames) {
    const value = visitParameters.get(name);
    if (value == null || value.length === 0) {
      continue;
    }
    link.searchParams.set(name, value);
  }
  return link.href;
}
