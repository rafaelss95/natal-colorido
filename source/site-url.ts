import { slug } from '#source/slug.ts';

const MAXIMUM_DNS_LABEL_LENGTH = 63;

export function isProductionBuild({ branch, productionBranch }: SiteAddress): boolean {
  return branch === productionBranch;
}

export function productionUrl({ productionHost }: SiteAddress): string {
  return `https://${productionHost}`;
}

export function siteUrl(address: SiteAddress): string {
  const { branch, productionBranch, workerHost } = address;
  if (branch == null || branch === productionBranch) {
    return productionUrl(address);
  }
  const previewName = slug(branch);
  const [workerName = '', ...domainParts] = workerHost.split('.');
  const label = `${previewName}-${workerName}`;
  if (previewName.length === 0 || label.length > MAXIMUM_DNS_LABEL_LENGTH) {
    return productionUrl(address);
  }
  return `https://${[label, ...domainParts].join('.')}`;
}

export type SiteAddress = {
  branch: string | null;
  productionBranch: string;
  productionHost: string;
  workerHost: string;
};
