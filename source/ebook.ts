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
  NUMBERED = 'numbered',
}

export enum PageImage {
  COCOA_TABLE_COLOR = 'cocoa-table-color',
  FRONT_DOOR_LINE = 'front-door',
  LIVING_ROOM_COLOR = 'living-room-color',
  ORNAMENTS_COLOR = 'ornaments-color',
  REINDEER_FOREST_LINE = 'reindeer-forest',
  SNOWMAN_FAMILY_COLOR = 'snowman-family-color',
  SNOWMAN_LINE = 'snowman',
  VILLAGE_LINE = 'village',
  WORKSHOP_COLOR = 'workshop-color',
}

const BOOK_DRAWING_COUNT = 48;
const OFFER_PRICE_PERCENT = 50.07;
const PERCENT_COUNT = 100;
const REGULAR_PRICE_IN_CENTS = 2990;
export const OFFER_DRAWING = 'cabin-night';
export const samplePages = [
  { image: SamplePage.CRISPIM, title: copy.text.drawingCrispim },
  { image: SamplePage.SLEIGH, title: copy.text.pageSleigh },
  { image: SamplePage.GINGERBREAD_HOUSE, title: copy.text.pageGingerbreadHouse },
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
