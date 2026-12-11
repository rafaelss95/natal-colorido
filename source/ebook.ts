import { copy } from "#source/copy.ts";

export enum SamplePage {
  CRISPIM = "crispim",
  ELF = "elf",
  NATIVITY = "nativity",
  SLEIGH = "sleigh",
  SNOWMAN = "snowman",
  TREE = "tree",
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

const BOOK_PAGE_COUNT = 12;
export const samplePages = [
  { image: SamplePage.CRISPIM, title: copy.text.pageCrispim },
  { image: SamplePage.SLEIGH, title: copy.text.pageSleigh },
  { image: SamplePage.ELF, title: copy.text.pageElf },
  { image: SamplePage.NATIVITY, title: copy.text.pageNativity },
  { image: SamplePage.SNOWMAN, title: copy.text.pageSnowman },
  { image: SamplePage.TREE, title: copy.text.pageTree },
] as const satisfies ReadonlyArray<SamplePageEntry>;

export const ebook: Ebook = {
  accessPeriod: copy.text.accessPeriod,
  checkoutUrl: "https://pay.kiwify.com.br/",
  deliveryMethod: copy.text.deliveryMethod,
  offerPriceInCents: 1497,
  pageCount: BOOK_PAGE_COUNT,
  paymentMethods: copy.text.paymentPix,
  printSize: copy.text.printSize,
  regularPriceInCents: 1990,
  supportEmail: "rafaelsantana3095@gmail.com",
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

export type SamplePageEntry = {
  image: SamplePage;
  title: string;
};
