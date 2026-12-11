const MAXIMUM_DNS_LABEL_LENGTH = 63;

export function isProductionBuild({ branch, productionBranch }: SiteAddress): boolean {
  return branch === productionBranch;
}

export function siteUrl({ branch, productionBranch, workerHost }: SiteAddress): string {
  const productionUrl = `https://${workerHost}`;
  if (branch == null || branch === productionBranch) {
    return productionUrl;
  }
  const previewName = branch
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "-")
    .replaceAll(/^-+|-+$/gu, "");
  const [workerName = "", ...domainParts] = workerHost.split(".");
  const label = `${previewName}-${workerName}`;
  if (previewName.length === 0 || label.length > MAXIMUM_DNS_LABEL_LENGTH) {
    return productionUrl;
  }
  return `https://${[label, ...domainParts].join(".")}`;
}

export type SiteAddress = {
  branch: string | null;
  productionBranch: string;
  workerHost: string;
};
