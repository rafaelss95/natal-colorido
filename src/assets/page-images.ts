import type { ImageMetadata } from "astro";
import cocoaColor from "#assets/pages/cocoa-color.svg";
import cocoaLine from "#assets/pages/cocoa.svg";
import crispimColor from "#assets/pages/crispim-color.svg";
import crispimLine from "#assets/pages/crispim.svg";
import downhillColor from "#assets/pages/downhill-color.svg";
import downhillLine from "#assets/pages/downhill.svg";
import elfColor from "#assets/pages/elf-color.svg";
import elfLine from "#assets/pages/elf.svg";
import nativityColor from "#assets/pages/nativity-color.svg";
import nativityLine from "#assets/pages/nativity.svg";
import ornamentColor from "#assets/pages/ornament-color.svg";
import ornamentLine from "#assets/pages/ornament.svg";
import rubiColor from "#assets/pages/rubi-color.svg";
import rubiLine from "#assets/pages/rubi.svg";
import sleighColor from "#assets/pages/sleigh-color.svg";
import sleighLine from "#assets/pages/sleigh.svg";
import snowmanColor from "#assets/pages/snowman-color.svg";
import snowmanLine from "#assets/pages/snowman.svg";
import stockingColor from "#assets/pages/stocking-color.svg";
import stockingLine from "#assets/pages/stocking.svg";
import treeColor from "#assets/pages/tree-color.svg";
import treeLine from "#assets/pages/tree.svg";
import wreathColor from "#assets/pages/wreath-color.svg";
import wreathLine from "#assets/pages/wreath.svg";
import { PageImage } from "#source/ebook.ts";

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

export type PageImageSet = {
  color: ImageMetadata;
  line: ImageMetadata;
};
