import type { IconName } from "#source/icons.ts";

export enum IncludedTag {
  BONUS = "bonus",
  INCLUDED = "included",
}

export type IncludedItem = {
  icon: IconName;
  label: string;
  tag: IncludedTag | null;
};
