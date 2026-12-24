import { PRODUCTION_URL } from '#source/site-address';

export enum PrintedSource {
  BOOK = 'livro',
  FREE_SAMPLE = 'folha-gratis',
}

export function printedLink(source: PrintedSource): string {
  return `${PRODUCTION_URL}/?utm_source=${source}`;
}
