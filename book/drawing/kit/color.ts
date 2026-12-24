import { Version } from '#drawing/kit/version';

export enum Color {
  BLUE = '#3d8fd6',
  BLUE_LIGHT = '#7cb9ea',
  BLUE_SHADE = '#2a6aa8',
  BRICK = '#c2563f',
  BRICK_SHADE = '#9c3f2c',
  BROWN = '#8a5428',
  BROWN_SHADE = '#643a18',
  COOKIE = '#e0a95e',
  COOKIE_SHADE = '#c58a40',
  CREAM = '#fff4e0',
  DARK = '#2d3540',
  DARK_SHADE = '#1f252d',
  FUR_BROWN = '#a8692f',
  FUR_BROWN_SHADE = '#83501f',
  GOLD = '#f7c42a',
  GOLD_LIGHT = '#fde27a',
  GOLD_SHADE = '#df9d0b',
  GRAY = '#aab4c0',
  GRAY_DARK = '#7f8a96',
  GRAY_SHADE = '#e4e9ef',
  GREEN = '#36a13c',
  GREEN_LIGHT = '#5cc05a',
  GREEN_SHADE = '#22792b',
  ICE = '#cfe7f7',
  ICING_SHADE = '#e9eef4',
  MINT = '#cfe7c4',
  MINT_SHADE = '#b4d3a6',
  NIGHT = '#2c3e6b',
  NIGHT_SHADE = '#22305a',
  NONE = 'none',
  ORANGE = '#f6891f',
  ORANGE_SHADE = '#d4680d',
  OUTLINE = '#141010',
  PEACH = '#f6c9a6',
  PEACH_SHADE = '#e7ad84',
  PINK = '#f59aaa',
  PINK_SHADE = '#e07b8e',
  PURPLE = '#8e5cc9',
  PURPLE_SHADE = '#6c3fa6',
  RED = '#e3262d',
  RED_SHADE = '#b5161e',
  SKIN = '#f6cfaa',
  SKIN_SHADE = '#e9b48a',
  SNOW_BLUE = '#a9d3ee',
  SNOW_EDGE = '#9cc4e2',
  SNOW_SHADE = '#dcecf8',
  TAN = '#e8c497',
  TAN_SHADE = '#d1a56f',
  TEAL = '#2bb3a3',
  TEAL_SHADE = '#1d8a7d',
  WARM_LIGHT = '#ffe08a',
  WHITE = '#ffffff',
  WOOD = '#b67a43',
  WOOD_SHADE = '#8f5a2b',
}

export function pageBackground(version: Version): Color {
  switch (version) {
    case Version.COLOR:
      return Color.CREAM;
    case Version.LINE:
      return Color.WHITE;
  }
}
