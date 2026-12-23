import type { CrispimMailAssets } from '#build/crispim-mail-assets';
import type { KitPage } from '#build/crispim-mail-page';
import type { PageCrop } from '#build/page-crop';
import { linePoseUrl } from '#build/crispim-mail-assets';
import { nameLinesHtml, pageGroups } from '#build/crispim-mail-page';
import { escapeHtml } from '#build/html-text';
import { levelStarsHtml } from '#build/level-stars';
import { pageCropHtml } from '#build/page-crop';
import { bookCopy } from '#source/copy';
import { DrawingLevel } from '#source/game-drawings';

enum CardCharacter {
  ALGODAO = 'algodao',
  BIRDS = 'birds',
  BUNNIES = 'bunnies',
  CRISPIM = 'crispim',
  ELF = 'elf',
  FOX = 'fox',
  KITTEN = 'kitten',
  LITTLE_SNOWMAN = 'little-snowman',
  OWLS = 'owls',
  PENGUIN = 'penguin',
  POLAR_BEAR = 'polar-bear',
  RUBI = 'rubi',
  TEDDY = 'teddy',
}

const PAGE_CARD_COUNT = 4;
const elfPage = { height: 1317, width: 1003 } as const;
const scenePage = { height: 900, width: 720 } as const;
const pageCrops = {
  cardinals: { bottom: 633, drawingId: 'cardinals', left: 0, page: scenePage, right: 720, top: 10 },
  elf: { bottom: 1160, drawingId: 'elf', left: 100, page: elfPage, right: 880, top: 130 },
  fireplace: {
    bottom: 900,
    drawingId: 'fireplace',
    left: 0,
    page: scenePage,
    right: 720,
    top: 175,
  },
  foxForest: {
    bottom: 900,
    drawingId: 'fox-forest',
    left: 0,
    page: scenePage,
    right: 720,
    top: 185,
  },
  igloo: { bottom: 900, drawingId: 'igloo', left: 0, page: scenePage, right: 720, top: 352 },
  owlMoon: { bottom: 900, drawingId: 'owl-moon', left: 0, page: scenePage, right: 720, top: 40 },
  reindeerForest: {
    bottom: 900,
    drawingId: 'reindeer-forest',
    left: 0,
    page: scenePage,
    right: 720,
    top: 170,
  },
  santaLetters: {
    bottom: 900,
    drawingId: 'santa-letters',
    left: 0,
    page: scenePage,
    right: 720,
    top: 150,
  },
  snowmanFamily: {
    bottom: 900,
    drawingId: 'snowman-family',
    left: 0,
    page: scenePage,
    right: 720,
    top: 85,
  },
  teddy: { bottom: 822, drawingId: 'teddy', left: 172, page: scenePage, right: 720, top: 108 },
} as const;
const greetingCards = [
  {
    art: pageCropArt(pageCrops.fireplace),
    characters: [CardCharacter.KITTEN],
    greeting: bookCopy.text.crispimMailGreetingMerryChristmas,
    level: DrawingLevel.DETAILED,
  },
  {
    art: linePoseArt('crispim/ringing-bell'),
    characters: [CardCharacter.CRISPIM],
    greeting: bookCopy.text.crispimMailGreetingHoHoHo,
    level: DrawingLevel.SIMPLE,
  },
  {
    art: linePoseArt('rubi/sitting'),
    characters: [CardCharacter.RUBI],
    greeting: bookCopy.text.crispimMailGreetingLove,
    level: DrawingLevel.SIMPLE,
  },
  {
    art: pageCropArt(pageCrops.snowmanFamily),
    characters: [CardCharacter.ALGODAO, CardCharacter.LITTLE_SNOWMAN],
    greeting: bookCopy.text.crispimMailGreetingTogether,
    level: DrawingLevel.DETAILED,
  },
  {
    art: pageCropArt(pageCrops.elf),
    characters: [CardCharacter.ELF],
    greeting: bookCopy.text.crispimMailGreetingGlad,
    level: DrawingLevel.SIMPLE,
  },
  {
    art: pageCropArt(pageCrops.santaLetters),
    characters: [CardCharacter.CRISPIM],
    greeting: bookCopy.text.crispimMailGreetingLetter,
    level: DrawingLevel.DETAILED,
  },
  {
    art: pageCropArt(pageCrops.igloo),
    characters: [CardCharacter.PENGUIN, CardCharacter.POLAR_BEAR],
    greeting: bookCopy.text.crispimMailGreetingHug,
    level: DrawingLevel.DETAILED,
  },
  {
    art: pageCropArt(pageCrops.teddy),
    characters: [CardCharacter.TEDDY],
    greeting: bookCopy.text.crispimMailGreetingGift,
    level: DrawingLevel.SIMPLE,
  },
  {
    art: pageCropArt(pageCrops.reindeerForest),
    characters: [CardCharacter.RUBI, CardCharacter.BUNNIES],
    greeting: bookCopy.text.crispimMailGreetingShine,
    level: DrawingLevel.DETAILED,
  },
  {
    art: linePoseArt('algodao/candy-cane'),
    characters: [CardCharacter.ALGODAO],
    greeting: bookCopy.text.crispimMailGreetingSweet,
    level: DrawingLevel.SIMPLE,
  },
  {
    art: linePoseArt('crispim/sledding'),
    characters: [CardCharacter.CRISPIM],
    greeting: bookCopy.text.crispimMailGreetingMagic,
    level: DrawingLevel.SIMPLE,
  },
  {
    art: pageCropArt(pageCrops.cardinals),
    characters: [CardCharacter.BIRDS],
    greeting: bookCopy.text.crispimMailGreetingHappyHolidays,
    level: DrawingLevel.DETAILED,
  },
  {
    art: pageCropArt(pageCrops.owlMoon),
    characters: [CardCharacter.OWLS, CardCharacter.BUNNIES],
    greeting: bookCopy.text.crispimMailGreetingLight,
    level: DrawingLevel.DETAILED,
  },
  {
    art: linePoseArt('algodao/juggling'),
    characters: [CardCharacter.ALGODAO],
    greeting: bookCopy.text.crispimMailGreetingJoy,
    level: DrawingLevel.SIMPLE,
  },
  {
    art: linePoseArt('rubi/sleeping'),
    characters: [CardCharacter.RUBI],
    greeting: bookCopy.text.crispimMailGreetingDreams,
    level: DrawingLevel.SIMPLE,
  },
  {
    art: pageCropArt(pageCrops.foxForest),
    characters: [CardCharacter.FOX],
    greeting: bookCopy.text.crispimMailGreetingNewYear,
    level: DrawingLevel.DETAILED,
  },
] as const;
export const GREETING_CARD_COUNT = greetingCards.length;

export function greetingCardPages(assets: CrispimMailAssets): ReadonlyArray<KitPage> {
  return pageGroups(greetingCards, PAGE_CARD_COUNT).map((cards) => ({
    content: `<div class="greeting-grid">${cards.map((card) => greetingCardHtml(assets, card)).join('')}</div>`,
    title: bookCopy.text.crispimMailColoringPageTitle,
  }));
}

function greetingCardHtml(
  assets: CrispimMailAssets,
  { art, characters, greeting, level }: GreetingCard,
): string {
  return `<div class="greeting-card" data-characters="${characters.join(' ')}" data-level="${level}"><div class="greeting-frame"><p class="greeting-text">${escapeHtml(greeting)}</p><div class="greeting-art">${art(assets)}</div>${nameLinesHtml()}${levelStarsHtml(level, 'card-level')}</div></div>`;
}

function linePoseArt(pose: string): CardArt {
  return (assets) => `<img alt="" src="${linePoseUrl(assets, pose)}">`;
}

function pageCropArt(crop: PageCrop): CardArt {
  return (assets) => pageCropHtml(assets, crop);
}

type CardArt = (assets: CrispimMailAssets) => string;

type GreetingCard = {
  art: CardArt;
  characters: ReadonlyArray<CardCharacter>;
  greeting: string;
  level: DrawingLevel;
};
