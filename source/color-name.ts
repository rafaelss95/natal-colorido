import { copy } from '#source/copy.ts';

export enum ColorName {
  BEIGE = 'beige',
  BLACK = 'black',
  BLUE = 'blue',
  BROWN = 'brown',
  CREAM = 'cream',
  DARK_BLUE = 'dark-blue',
  DARK_BROWN = 'dark-brown',
  DARK_GRAY = 'dark-gray',
  DARK_GREEN = 'dark-green',
  DARK_RED = 'dark-red',
  GOLD = 'gold',
  GRAY = 'gray',
  GREEN = 'green',
  LIGHT_BLUE = 'light-blue',
  LIGHT_BROWN = 'light-brown',
  LIGHT_GRAY = 'light-gray',
  LIGHT_GREEN = 'light-green',
  LIGHT_PINK = 'light-pink',
  LIGHT_YELLOW = 'light-yellow',
  LILAC = 'lilac',
  MINT = 'mint',
  NAVY = 'navy',
  ORANGE = 'orange',
  PEACH = 'peach',
  PINK = 'pink',
  PURPLE = 'purple',
  RED = 'red',
  TURQUOISE = 'turquoise',
  YELLOW = 'yellow',
}

const colorNameTexts = {
  [ColorName.BEIGE]: copy.text.colorBeige,
  [ColorName.BLACK]: copy.text.colorBlack,
  [ColorName.BLUE]: copy.text.colorBlue,
  [ColorName.BROWN]: copy.text.colorBrown,
  [ColorName.CREAM]: copy.text.colorCream,
  [ColorName.DARK_BLUE]: copy.text.colorDarkBlue,
  [ColorName.DARK_BROWN]: copy.text.colorDarkBrown,
  [ColorName.DARK_GRAY]: copy.text.colorDarkGray,
  [ColorName.DARK_GREEN]: copy.text.colorDarkGreen,
  [ColorName.DARK_RED]: copy.text.colorDarkRed,
  [ColorName.GOLD]: copy.text.colorGold,
  [ColorName.GRAY]: copy.text.colorGray,
  [ColorName.GREEN]: copy.text.colorGreen,
  [ColorName.LIGHT_BLUE]: copy.text.colorLightBlue,
  [ColorName.LIGHT_BROWN]: copy.text.colorLightBrown,
  [ColorName.LIGHT_GRAY]: copy.text.colorLightGray,
  [ColorName.LIGHT_GREEN]: copy.text.colorLightGreen,
  [ColorName.LIGHT_PINK]: copy.text.colorLightPink,
  [ColorName.LIGHT_YELLOW]: copy.text.colorLightYellow,
  [ColorName.LILAC]: copy.text.colorLilac,
  [ColorName.MINT]: copy.text.colorMint,
  [ColorName.NAVY]: copy.text.colorNavy,
  [ColorName.ORANGE]: copy.text.colorOrange,
  [ColorName.PEACH]: copy.text.colorPeach,
  [ColorName.PINK]: copy.text.colorPink,
  [ColorName.PURPLE]: copy.text.colorPurple,
  [ColorName.RED]: copy.text.colorRed,
  [ColorName.TURQUOISE]: copy.text.colorTurquoise,
  [ColorName.YELLOW]: copy.text.colorYellow,
} as const satisfies Readonly<Record<ColorName, string>>;

export function capitalizedColorNameText(name: ColorName): string {
  const text = colorNameText(name);
  return `${text.charAt(0).toLocaleUpperCase()}${text.slice(1)}`;
}

export function colorNameText(name: ColorName): string {
  return colorNameTexts[name];
}
