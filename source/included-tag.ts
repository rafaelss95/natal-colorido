import type { IconComponent } from "#source/icons.ts";

export enum IncludedTag {
  BONUS = "bonus",
  INCLUDED = "included",
}

export type IncludedItem = {
  icon: IconComponent;
  label: string;
  tag: IncludedTag;
};
