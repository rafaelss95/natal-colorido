import { copy } from '#source/copy';

export enum SamplePage {
  GINGERBREAD_HOUSE = 'gingerbread-house',
  SLEIGH = 'sleigh',
  TREE_FRIENDS = 'tree-friends',
}

export enum BookPage {
  ADVENT = 'advent',
  CERTIFICATE = 'certificate',
  COLOR_IDEAS = 'color-ideas',
  COVER = 'cover',
  NUMBERED = 'numbered',
}

export enum PageImage {
  COCOA_COLOR = 'cocoa-color',
  CRISPIM_COLOR = 'crispim-color',
  ORNAMENT_COLOR = 'ornament-color',
  RUBI_LINE = 'rubi',
  SNOWMAN_COLOR = 'snowman-color',
  SNOWMAN_LINE = 'snowman',
  TREE_COLOR = 'tree-color',
  WREATH_LINE = 'wreath',
}

const BOOK_DRAWING_COUNT = 48;
const OFFER_PRICE_PERCENT = 50.07;
const PERCENT_COUNT = 100;
const REGULAR_PRICE_IN_CENTS = 2990;
export const OFFER_DRAWING = 'nutcracker';
export const samplePages = [
  { image: SamplePage.SLEIGH, title: copy.text.pageSleigh },
  { image: SamplePage.GINGERBREAD_HOUSE, title: copy.text.pageGingerbreadHouse },
  { image: SamplePage.TREE_FRIENDS, title: copy.text.pageTreeFriends },
] as const satisfies ReadonlyArray<SamplePageEntry>;

export const ebook: Ebook = {
  drawingCount: BOOK_DRAWING_COUNT,
  offerPriceInCents: Math.round((REGULAR_PRICE_IN_CENTS * OFFER_PRICE_PERCENT) / PERCENT_COUNT),
  paymentMethods: copy.text.paymentMethods,
  regularPriceInCents: REGULAR_PRICE_IN_CENTS,
  supportEmail: 'contato@natalcolorido.com.br',
};

export type Ebook = {
  drawingCount: number;
  offerPriceInCents: number;
  paymentMethods: string;
  regularPriceInCents: number;
  supportEmail: string;
};

export type SamplePageEntry = { image: SamplePage; title: string };
