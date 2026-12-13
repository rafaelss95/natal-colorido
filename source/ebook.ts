import { copy } from '#source/copy';

export enum SamplePage {
  GINGERBREAD_HOUSE = 'gingerbread-house',
  SLEIGH = 'sleigh',
  TREE_FRIENDS = 'tree-friends',
}

export enum OfferExample {
  COOKIES = 'cookies',
  FOX_FOREST = 'fox-forest',
  NUTCRACKER = 'nutcracker',
  POLAR_BEAR = 'polar-bear',
  SNOWMAN_FAMILY = 'snowman-family',
  TRAIN = 'train',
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
export const offerExamples = [
  { image: OfferExample.NUTCRACKER, isColored: false, title: copy.text.pageNutcracker },
  { image: OfferExample.COOKIES, isColored: false, title: copy.text.pageCookies },
  { image: OfferExample.POLAR_BEAR, isColored: false, title: copy.text.pagePolarBear },
  { image: OfferExample.SNOWMAN_FAMILY, isColored: false, title: copy.text.pageSnowmanFamily },
  { image: OfferExample.FOX_FOREST, isColored: false, title: copy.text.pageFoxForest },
  { image: OfferExample.TRAIN, isColored: true, title: copy.text.pageTrain },
] as const satisfies ReadonlyArray<OfferExampleEntry>;
export const samplePages = [
  { image: SamplePage.SLEIGH, title: copy.text.pageSleigh },
  { image: SamplePage.GINGERBREAD_HOUSE, title: copy.text.pageGingerbreadHouse },
  { image: SamplePage.TREE_FRIENDS, title: copy.text.pageTreeFriends },
] as const satisfies ReadonlyArray<SamplePageEntry>;

export const ebook: Ebook = {
  drawingCount: BOOK_DRAWING_COUNT,
  offerPriceInCents: 1497,
  paymentMethods: copy.text.paymentMethods,
  regularPriceInCents: 2990,
  supportEmail: 'contato@natalcolorido.com.br',
};

export type Ebook = {
  drawingCount: number | null;
  offerPriceInCents: number;
  paymentMethods: string | null;
  regularPriceInCents: number;
  supportEmail: string;
};

export type OfferExampleEntry = { image: OfferExample; isColored: boolean; title: string };

export type SamplePageEntry = { image: SamplePage; title: string };
