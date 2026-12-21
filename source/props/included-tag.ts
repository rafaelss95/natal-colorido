import type { IconComponent } from '#source/props/icons';

export enum IncludedTag {
  BONUS = 'bonus',
  INCLUDED = 'included',
}

export type IncludedItem = {
  icon: IconComponent;
  label: string;
  purpose: string;
  tag: IncludedTag;
};
