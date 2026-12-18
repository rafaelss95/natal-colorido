import { siteAddress } from '#source/site-address';
import { productionUrl } from '#source/site-url';

export const FREE_SAMPLE_DRAWING = 'crispim';
export const FREE_SAMPLE_PATH = '/crispim.pdf';
export const freeSampleAddress = productionUrl(siteAddress);
export const freeSampleLink = `${freeSampleAddress}/?utm_source=folha-gratis`;
