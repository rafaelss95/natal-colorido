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
import crispimColorSample from "#assets/samples/crispim-color.webp";
import crispimLineSample from "#assets/samples/crispim.webp";
import elfColorSample from "#assets/samples/elf-color.webp";
import elfLineSample from "#assets/samples/elf.webp";
import nativityColorSample from "#assets/samples/nativity-color.webp";
import nativityLineSample from "#assets/samples/nativity.webp";
import sleighColorSample from "#assets/samples/sleigh-color.webp";
import sleighLineSample from "#assets/samples/sleigh.webp";
import snowmanColorSample from "#assets/samples/snowman-color.webp";
import snowmanLineSample from "#assets/samples/snowman.webp";
import treeColorSample from "#assets/samples/tree-color.webp";
import treeLineSample from "#assets/samples/tree.webp";
import { PageImage, SamplePage } from "#source/ebook.ts";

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
  [SamplePage.CRISPIM]: { color: crispimColorSample, line: crispimLineSample },
  [SamplePage.ELF]: { color: elfColorSample, line: elfLineSample },
  [SamplePage.NATIVITY]: { color: nativityColorSample, line: nativityLineSample },
  [SamplePage.SLEIGH]: { color: sleighColorSample, line: sleighLineSample },
  [SamplePage.SNOWMAN]: { color: snowmanColorSample, line: snowmanLineSample },
  [SamplePage.TREE]: { color: treeColorSample, line: treeLineSample },
};

export type PageImageSet = {
  color: ImageMetadata;
  line: ImageMetadata;
};
