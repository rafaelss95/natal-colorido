import type { ImageMetadata } from 'astro';
import cocoaColor from '#assets/pages/cocoa-color.webp';
import crispimColor from '#assets/pages/crispim-color.webp';
import ornamentColor from '#assets/pages/ornament-color.webp';
import rubiLine from '#assets/pages/rubi.webp';
import snowmanColor from '#assets/pages/snowman-color.webp';
import snowmanLine from '#assets/pages/snowman.webp';
import treeColor from '#assets/pages/tree-color.webp';
import wreathLine from '#assets/pages/wreath.webp';
import adventSample from '#assets/samples/advent.webp';
import certificateSample from '#assets/samples/certificate.webp';
import colorIdeasSample from '#assets/samples/color-ideas.webp';
import coverSample from '#assets/samples/cover.webp';
import gingerbreadHouseColorSample from '#assets/samples/gingerbread-house-color.webp';
import gingerbreadHouseLineSample from '#assets/samples/gingerbread-house.webp';
import numberedSample from '#assets/samples/numbered.webp';
import sleighColorSample from '#assets/samples/sleigh-color.webp';
import sleighLineSample from '#assets/samples/sleigh.webp';
import treeFriendsColorSample from '#assets/samples/tree-friends-color.webp';
import treeFriendsLineSample from '#assets/samples/tree-friends.webp';
import { BookPage, PageImage, SamplePage } from '#source/ebook';

export { default as offerDrawingImage } from '#assets/samples/nutcracker.webp';

export const bookPageImages: Readonly<Record<BookPage, ImageMetadata>> = {
  [BookPage.ADVENT]: adventSample,
  [BookPage.CERTIFICATE]: certificateSample,
  [BookPage.COLOR_IDEAS]: colorIdeasSample,
  [BookPage.COVER]: coverSample,
  [BookPage.NUMBERED]: numberedSample,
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
