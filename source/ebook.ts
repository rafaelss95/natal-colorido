import { copy } from "#source/copy.ts";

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

export const previewPages = [
  { image: PageImage.CRISPIM, title: copy.text.pageCrispim },
  { image: PageImage.SLEIGH, title: copy.text.pageSleigh },
  { image: PageImage.RUBI, title: copy.text.pageRubi },
  { image: PageImage.ELF, title: copy.text.pageElf },
  { image: PageImage.DOWNHILL, title: copy.text.pageDownhill },
  { image: PageImage.NATIVITY, title: copy.text.pageNativity },
  { image: PageImage.SNOWMAN, title: copy.text.pageSnowman },
  { image: PageImage.COCOA, title: copy.text.pageCocoa },
  { image: PageImage.STOCKING, title: copy.text.pageStocking },
  { image: PageImage.WREATH, title: copy.text.pageWreath },
  { image: PageImage.ORNAMENT, title: copy.text.pageOrnament },
  { image: PageImage.TREE, title: copy.text.pageTree },
] as const satisfies ReadonlyArray<PreviewPage>;

export const ebook: Ebook = {
  accessPeriod: copy.text.accessPeriod,
  checkoutUrl: "https://pay.kiwify.com.br/",
  deliveryMethod: copy.text.deliveryMethod,
  offerPriceInCents: 1497,
  pageCount: previewPages.length,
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

export type PreviewPage = {
  image: PageImage;
  title: string;
};
