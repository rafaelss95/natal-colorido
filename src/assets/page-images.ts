import type { ImageMetadata } from 'astro';
import cocoaColor from '#assets/pages/cocoa-color.webp';
import crispimColor from '#assets/pages/crispim-color.webp';
import ornamentColor from '#assets/pages/ornament-color.webp';
import rubiLine from '#assets/pages/rubi.webp';
import snowmanColor from '#assets/pages/snowman-color.webp';
import snowmanLine from '#assets/pages/snowman.webp';
import treeColor from '#assets/pages/tree-color.webp';
import wreathLine from '#assets/pages/wreath.webp';
import cookiesLineSample from '#assets/samples/cookies.webp';
import foxForestLineSample from '#assets/samples/fox-forest.webp';
import gingerbreadHouseColorSample from '#assets/samples/gingerbread-house-color.webp';
import gingerbreadHouseLineSample from '#assets/samples/gingerbread-house.webp';
import nutcrackerLineSample from '#assets/samples/nutcracker.webp';
import polarBearLineSample from '#assets/samples/polar-bear.webp';
import sleighColorSample from '#assets/samples/sleigh-color.webp';
import sleighLineSample from '#assets/samples/sleigh.webp';
import snowmanFamilyLineSample from '#assets/samples/snowman-family.webp';
import trainColorSample from '#assets/samples/train-color.webp';
import treeFriendsColorSample from '#assets/samples/tree-friends-color.webp';
import treeFriendsLineSample from '#assets/samples/tree-friends.webp';
import { OfferExample, PageImage, SamplePage } from '#source/ebook';

export const offerExampleImages: Readonly<Record<OfferExample, ImageMetadata>> = {
  [OfferExample.COOKIES]: cookiesLineSample,
  [OfferExample.FOX_FOREST]: foxForestLineSample,
  [OfferExample.POLAR_BEAR]: polarBearLineSample,
  [OfferExample.SNOWMAN_FAMILY]: snowmanFamilyLineSample,
  [OfferExample.TRAIN]: trainColorSample,
  [OfferExample.NUTCRACKER]: nutcrackerLineSample,
};
export const pageImages: Readonly<Record<PageImage, ImageMetadata>> = {
  [PageImage.COCOA_COLOR]: cocoaColor,
  [PageImage.CRISPIM_COLOR]: crispimColor,
  [PageImage.ORNAMENT_COLOR]: ornamentColor,
  [PageImage.RUBI_LINE]: rubiLine,
  [PageImage.SNOWMAN_COLOR]: snowmanColor,
  [PageImage.SNOWMAN_LINE]: snowmanLine,
  [PageImage.TREE_COLOR]: treeColor,
  [PageImage.WREATH_LINE]: wreathLine,
};
export const sampleImages: Readonly<Record<SamplePage, PageImageSet>> = {
  [SamplePage.GINGERBREAD_HOUSE]: {
    color: gingerbreadHouseColorSample,
    line: gingerbreadHouseLineSample,
  },
  [SamplePage.SLEIGH]: { color: sleighColorSample, line: sleighLineSample },
  [SamplePage.TREE_FRIENDS]: { color: treeFriendsColorSample, line: treeFriendsLineSample },
};

export type PageImageSet = { color: ImageMetadata; line: ImageMetadata };
