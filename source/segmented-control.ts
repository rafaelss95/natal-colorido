export enum SegmentedControlRole {
  GROUP = 'group',
  TABLIST = 'tablist',
}

export enum SegmentedControlSize {
  LARGE = 'large',
  MEDIUM = 'medium',
}

export enum SegmentedControlWidth {
  CONTENT = 'content',
  EQUAL = 'equal',
  FULL_ON_PHONE = 'full-on-phone',
}

export type SegmentedControlMode = { hint?: string; label: string; mode: string };
