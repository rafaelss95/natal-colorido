import type { ImageMetadata } from 'astro';
import cocoaTableColor from '#assets/pages/cocoa-table-color.webp';
import cookiesColor from '#assets/pages/cookies-color.webp';
import gingerbreadFamilyColor from '#assets/pages/gingerbread-family-color.webp';
import livingRoomColor from '#assets/pages/living-room-color.webp';
import owlMoonLine from '#assets/pages/owl-moon.webp';
import polarBearLine from '#assets/pages/polar-bear.webp';
import reindeerForestLine from '#assets/pages/reindeer-forest.webp';
import santaLettersColor from '#assets/pages/santa-letters-color.webp';
import snowmanFamilyColor from '#assets/pages/snowman-family-color.webp';
import snowmanLine from '#assets/pages/snowman.webp';
import trainLine from '#assets/pages/train.webp';
import villageLine from '#assets/pages/village.webp';
import workshopColor from '#assets/pages/workshop-color.webp';
import adventSample from '#assets/samples/advent.webp';
import certificateSample from '#assets/samples/certificate.webp';
import colorIdeasSample from '#assets/samples/color-ideas.webp';
import coverSample from '#assets/samples/cover.webp';
import crispimColorSample from '#assets/samples/crispim-color.webp';
import crispimLineSample from '#assets/samples/crispim.webp';
import drawingSample from '#assets/samples/drawing.webp';
import gingerbreadHouseColorSample from '#assets/samples/gingerbread-house-color.webp';
import gingerbreadHouseLineSample from '#assets/samples/gingerbread-house.webp';
import numberedSample from '#assets/samples/numbered.webp';
import sleighColorSample from '#assets/samples/sleigh-color.webp';
import sleighLineSample from '#assets/samples/sleigh.webp';
import { BookPage, PageImage, SamplePage } from '#source/ebook';

export const bookPageImages: Readonly<Record<BookPage, ImageMetadata>> = {
  [BookPage.ADVENT]: adventSample,
  [BookPage.CERTIFICATE]: certificateSample,
  [BookPage.COLOR_IDEAS]: colorIdeasSample,
  [BookPage.COVER]: coverSample,
  [BookPage.DRAWING]: drawingSample,
  [BookPage.NUMBERED]: numberedSample,
};
export const pageImages: Readonly<Record<PageImage, ImageMetadata>> = {
  [PageImage.COCOA_TABLE_COLOR]: cocoaTableColor,
  [PageImage.COOKIES_COLOR]: cookiesColor,
  [PageImage.GINGERBREAD_FAMILY_COLOR]: gingerbreadFamilyColor,
  [PageImage.LIVING_ROOM_COLOR]: livingRoomColor,
  [PageImage.OWL_MOON_LINE]: owlMoonLine,
  [PageImage.POLAR_BEAR_LINE]: polarBearLine,
  [PageImage.REINDEER_FOREST_LINE]: reindeerForestLine,
  [PageImage.SANTA_LETTERS_COLOR]: santaLettersColor,
  [PageImage.SNOWMAN_FAMILY_COLOR]: snowmanFamilyColor,
  [PageImage.SNOWMAN_LINE]: snowmanLine,
  [PageImage.TRAIN_LINE]: trainLine,
  [PageImage.VILLAGE_LINE]: villageLine,
  [PageImage.WORKSHOP_COLOR]: workshopColor,
};
export const sampleImages: Readonly<Record<SamplePage, PageImageSet>> = {
  [SamplePage.CRISPIM]: { color: crispimColorSample, line: crispimLineSample },
  [SamplePage.GINGERBREAD_HOUSE]: {
    color: gingerbreadHouseColorSample,
    line: gingerbreadHouseLineSample,
  },
  [SamplePage.SLEIGH]: { color: sleighColorSample, line: sleighLineSample },
};

export type PageImageSet = { color: ImageMetadata; line: ImageMetadata };
