import { copy } from "#source/copy.ts";

export enum SamplePage {
  GINGERBREAD_HOUSE = "gingerbread-house",
  SLEIGH = "sleigh",
  TREE_FRIENDS = "tree-friends",
}

export enum OfferExample {
  COOKIES = "cookies",
  FOX_FOREST = "fox-forest",
  POLAR_BEAR = "polar-bear",
  SNOWMAN_FAMILY = "snowman-family",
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
  { image: OfferExample.SNOWMAN_FAMILY, title: copy.text.pageSnowmanFamily },
  { image: OfferExample.COOKIES, title: copy.text.pageCookies },
  { image: OfferExample.POLAR_BEAR, title: copy.text.pagePolarBear },
  { image: OfferExample.FOX_FOREST, title: copy.text.pageFoxForest },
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
  title: string;
};

export type SamplePageEntry = {
  image: SamplePage;
  title: string;
};
