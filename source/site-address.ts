import type { SiteAddress } from '#source/site-url';
import { productionUrl } from '#source/site-url';

export const siteAddress: SiteAddress = {
  branch: typeof process === 'undefined' ? null : (process.env.WORKERS_CI_BRANCH ?? null),
  productionBranch: 'main',
  productionHost: 'natalcolorido.com.br',
  workerHost: 'natal-colorido.espacocriativo.workers.dev',
};
export const PRODUCTION_URL = productionUrl(siteAddress);
