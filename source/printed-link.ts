import { siteAddress } from '#source/site-address';
import { productionUrl } from '#source/site-url';

export enum PrintedSource {
  BOOK = 'livro',
  FREE_SAMPLE = 'folha-gratis',
}

export const PRINTED_ADDRESS = productionUrl(siteAddress);

export function printedLink(source: PrintedSource): string {
  return `${PRINTED_ADDRESS}/?utm_source=${source}`;
}
