import type { ImageMetadata } from "astro";
import cocoaColor from "#assets/pages/cocoa-color.webp";
import cocoaLine from "#assets/pages/cocoa.webp";
import crispimColor from "#assets/pages/crispim-color.webp";
import crispimLine from "#assets/pages/crispim.webp";
import downhillColor from "#assets/pages/downhill-color.webp";
import downhillLine from "#assets/pages/downhill.webp";
import elfColor from "#assets/pages/elf-color.webp";
import elfLine from "#assets/pages/elf.webp";
import nativityColor from "#assets/pages/nativity-color.webp";
import nativityLine from "#assets/pages/nativity.webp";
import ornamentColor from "#assets/pages/ornament-color.webp";
import ornamentLine from "#assets/pages/ornament.webp";
import rubiColor from "#assets/pages/rubi-color.webp";
import rubiLine from "#assets/pages/rubi.webp";
import sleighColor from "#assets/pages/sleigh-color.webp";
import sleighLine from "#assets/pages/sleigh.webp";
import snowmanColor from "#assets/pages/snowman-color.webp";
import snowmanLine from "#assets/pages/snowman.webp";
import stockingColor from "#assets/pages/stocking-color.webp";
import stockingLine from "#assets/pages/stocking.webp";
import treeColor from "#assets/pages/tree-color.webp";
import treeLine from "#assets/pages/tree.webp";
import wreathColor from "#assets/pages/wreath-color.webp";
import wreathLine from "#assets/pages/wreath.webp";
import cookiesLineSample from "#assets/samples/cookies.webp";
import foxForestLineSample from "#assets/samples/fox-forest.webp";
import gingerbreadHouseColorSample from "#assets/samples/gingerbread-house-color.webp";
import gingerbreadHouseLineSample from "#assets/samples/gingerbread-house.webp";
import nutcrackerLineSample from "#assets/samples/nutcracker.webp";
import polarBearLineSample from "#assets/samples/polar-bear.webp";
import sleighColorSample from "#assets/samples/sleigh-color.webp";
import sleighLineSample from "#assets/samples/sleigh.webp";
import snowGlobeLineSample from "#assets/samples/snow-globe.webp";
import snowmanFamilyLineSample from "#assets/samples/snowman-family.webp";
import trainColorSample from "#assets/samples/train-color.webp";
import treeFriendsColorSample from "#assets/samples/tree-friends-color.webp";
import treeFriendsLineSample from "#assets/samples/tree-friends.webp";
import { OfferExample, PageImage, SamplePage } from "#source/ebook.ts";

export const offerExampleImages: Readonly<Record<OfferExample, ImageMetadata>> = {
  [OfferExample.COOKIES]: cookiesLineSample,
  [OfferExample.FOX_FOREST]: foxForestLineSample,
  [OfferExample.POLAR_BEAR]: polarBearLineSample,
  [OfferExample.SNOW_GLOBE]: snowGlobeLineSample,
  [OfferExample.SNOWMAN_FAMILY]: snowmanFamilyLineSample,
  [OfferExample.TRAIN]: trainColorSample,
  [OfferExample.NUTCRACKER]: nutcrackerLineSample,
};
export const pageImages: Readonly<Record<PageImage, PageImageSet>> = {
  [PageImage.COCOA]: { color: cocoaColor, line: cocoaLine },
  [PageImage.CRISPIM]: { color: crispimColor, line: crispimLine },
  [PageImage.DOWNHILL]: { color: downhillColor, line: downhillLine },
  [PageImage.ELF]: { color: elfColor, line: elfLine },
  [PageImage.NATIVITY]: { color: nativityColor, line: nativityLine },
  [PageImage.ORNAMENT]: { color: ornamentColor, line: ornamentLine },
  [PageImage.RUBI]: { color: rubiColor, line: rubiLine },
  [PageImage.SLEIGH]: { color: sleighColor, line: sleighLine },
  [PageImage.SNOWMAN]: { color: snowmanColor, line: snowmanLine },
  [PageImage.STOCKING]: { color: stockingColor, line: stockingLine },
  [PageImage.TREE]: { color: treeColor, line: treeLine },
  [PageImage.WREATH]: { color: wreathColor, line: wreathLine },
};
export const sampleImages: Readonly<Record<SamplePage, PageImageSet>> = {
  [SamplePage.GINGERBREAD_HOUSE]: {
    color: gingerbreadHouseColorSample,
    line: gingerbreadHouseLineSample,
  },
  [SamplePage.SLEIGH]: { color: sleighColorSample, line: sleighLineSample },
  [SamplePage.TREE_FRIENDS]: { color: treeFriendsColorSample, line: treeFriendsLineSample },
};

export type PageImageSet = {
  color: ImageMetadata;
  line: ImageMetadata;
};
