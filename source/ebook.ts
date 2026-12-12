import { copy } from "#source/copy.ts";

export enum SamplePage {
  GINGERBREAD_HOUSE = "gingerbread-house",
  SLEIGH = "sleigh",
  TREE_FRIENDS = "tree-friends",
}

export enum OfferExample {
  COOKIES = "cookies",
  FOX_FOREST = "fox-forest",
  NUTCRACKER = "nutcracker",
  POLAR_BEAR = "polar-bear",
  SNOWMAN_FAMILY = "snowman-family",
  SNOW_GLOBE = "snow-globe",
  TRAIN = "train",
}

export enum PageImage {
  COCOA = "cocoa",
  CRISPIM = "crispim",
  DOWNHILL = "downhill",
  ELF = "elf",
  NATIVITY = "nativity",
  ORNAMENT = "ornament",
  RUBI = "rubi",
  SLEIGH = "sleigh",
  SNOWMAN = "snowman",
  STOCKING = "stocking",
  TREE = "tree",
  WREATH = "wreath",
}

const BOOK_PAGE_COUNT = 48;
export const offerExamples = [
  { image: OfferExample.NUTCRACKER, isColored: false, title: copy.text.pageNutcracker },
  { image: OfferExample.COOKIES, isColored: false, title: copy.text.pageCookies },
  { image: OfferExample.SNOW_GLOBE, isColored: false, title: copy.text.pageSnowGlobe },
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
  accessPeriod: copy.text.accessPeriod,
  checkoutUrl: "https://pay.kirvano.com/",
  deliveryMethod: copy.text.deliveryMethod,
  offerPriceInCents: 1497,
  pageCount: BOOK_PAGE_COUNT,
  paymentMethods: copy.text.paymentMethods,
  printSize: copy.text.printSize,
  regularPriceInCents: 1990,
  supportEmail: "contato@natalcolorido.com.br",
};

export type Ebook = {
  accessPeriod: string | null;
  checkoutUrl: string | null;
  deliveryMethod: string | null;
  offerPriceInCents: number;
  pageCount: number | null;
  paymentMethods: string | null;
  printSize: string | null;
  regularPriceInCents: number;
  supportEmail: string;
};

export type OfferExampleEntry = {
  image: OfferExample;
  isColored: boolean;
  title: string;
};

export type SamplePageEntry = {
  image: SamplePage;
  title: string;
};
