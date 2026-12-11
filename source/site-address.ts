import type { SiteAddress } from "#source/site-url.ts";

export const siteAddress: SiteAddress = {
  branch: process.env["WORKERS_CI_BRANCH"] ?? null,
  productionBranch: "main",
  workerHost: "natal-colorido.espacocriativo.workers.dev",
};
