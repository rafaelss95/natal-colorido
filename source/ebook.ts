import { copy } from '#source/copy';

export enum SamplePage {
  CRISPIM = 'crispim',
  GINGERBREAD_HOUSE = 'gingerbread-house',
  SLEIGH = 'sleigh',
}

export enum BookPage {
  ADVENT = 'advent',
  CERTIFICATE = 'certificate',
  COLOR_IDEAS = 'color-ideas',
  COVER = 'cover',
  DRAWING = 'drawing',
  NUMBERED = 'numbered',
}

export enum PageImage {
  COCOA_TABLE_COLOR = 'cocoa-table-color',
  COOKIES_COLOR = 'cookies-color',
  GINGERBREAD_FAMILY_COLOR = 'gingerbread-family-color',
  LIVING_ROOM_COLOR = 'living-room-color',
  OWL_MOON_LINE = 'owl-moon',
  POLAR_BEAR_LINE = 'polar-bear',
  REINDEER_FOREST_LINE = 'reindeer-forest',
  SANTA_LETTERS_COLOR = 'santa-letters-color',
  SNOWMAN_FAMILY_COLOR = 'snowman-family-color',
  SNOWMAN_LINE = 'snowman',
  TRAIN_LINE = 'train',
  VILLAGE_LINE = 'village',
  WORKSHOP_COLOR = 'workshop-color',
}

export const OFFER_DRAWING = 'fireplace';
export const coverPages = {
  center: PageImage.WORKSHOP_COLOR,
  left: PageImage.SNOWMAN_FAMILY_COLOR,
  right: PageImage.REINDEER_FOREST_LINE,
} as const satisfies CoverPages;
export const samplePages = [
  { image: SamplePage.CRISPIM, title: copy.text.drawingCrispim },
  { image: SamplePage.SLEIGH, title: copy.text.pageSleigh },
  { image: SamplePage.GINGERBREAD_HOUSE, title: copy.text.pageGingerbreadHouse },
] as const satisfies ReadonlyArray<SamplePageEntry>;

export const ebook: Ebook = {
  guaranteeInDays: 7,
  paymentMethods: copy.text.paymentMethods,
  supportEmail: 'contato@natalcolorido.com.br',
};

export type CoverPages = { center: PageImage; left: PageImage; right: PageImage };

export type Ebook = { guaranteeInDays: number; paymentMethods: string; supportEmail: string };

export type SamplePageEntry = { image: SamplePage; title: string };
