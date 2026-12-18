export enum IconFill {
  OUTLINE = 'outline',
  SOLID = 'solid',
}

export enum IconSize {
  EXTRA_LARGE = 20,
  EXTRA_SMALL = 12,
  LARGE = 18,
  MEDIUM = 16,
  SMALL = 14,
}

export type IconComponent = (props: IconProps) => unknown;

export type IconProps = {
  fill?: IconFill;
  isOnTextLine?: boolean;
  size?: IconSize;
  strokeWidth?: number;
};
