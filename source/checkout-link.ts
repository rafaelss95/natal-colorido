export const CHECKOUT_URL = 'https://pay.kiwify.com.br/ibYDVS3';
export const VISIT_PARAMETER_STORAGE_KEY = 'natal-colorido:visit-parameters';
const SITE_SOURCE_NAME = 'site';
const SOURCE_PARAMETER_NAME = 'src';
const forwardedParameterNames = [
  'fbclid',
  'gclid',
  'sck',
  'src',
  'utm_campaign',
  'utm_content',
  'utm_medium',
  'utm_source',
  'utm_term',
] as const;

export function checkoutLink(checkoutUrl = CHECKOUT_URL, visitSearch?: string): string {
  const link = new URL(checkoutUrl);
  link.searchParams.set(SOURCE_PARAMETER_NAME, SITE_SOURCE_NAME);
  for (const [name, value] of forwardedEntries(visitSearch ?? null)) {
    link.searchParams.set(name, value);
  }
  return link.href;
}

export function mergedVisitSearch(stored: string | null, search: string): string {
  const merged: Partial<Record<ForwardedParameterName, string>> = {};
  for (const [name, value] of forwardedEntries(stored)) {
    merged[name] = value;
  }
  for (const [name, value] of forwardedEntries(search)) {
    merged[name] = value;
  }
  const parameters = new URLSearchParams();
  for (const name of forwardedParameterNames) {
    const value = merged[name];
    if (value == null) {
      continue;
    }
    parameters.set(name, value);
  }
  return parameters.toString();
}

function forwardedEntries(
  search: string | null,
): ReadonlyArray<readonly [ForwardedParameterName, string]> {
  if (search == null || search.length === 0) {
    return [];
  }
  const source = new URLSearchParams(search);
  const entries: [ForwardedParameterName, string][] = [];
  for (const name of forwardedParameterNames) {
    const value = source.get(name);
    if (value == null || value.length === 0) {
      continue;
    }
    entries.push([name, value]);
  }
  return entries;
}

type ForwardedParameterName = (typeof forwardedParameterNames)[number];
