import type { CrispimMailAssets } from '#build/crispim-mail-assets';
import type { KitPage } from '#build/crispim-mail-page';
import type { PageCrop } from '#build/page-crop';
import { linePoseUrl } from '#build/crispim-mail-assets';
import { nameLinesHtml, pageGroups } from '#build/crispim-mail-page';
import { escapeHtml } from '#build/html-text';
import { pageCropHtml } from '#build/page-crop';
import { bookCopy } from '#source/copy';

enum CardCharacter {
  ALGODAO = 'algodao',
  BUNNIES = 'bunnies',
  CRISPIM = 'crispim',
  ELF = 'elf',
  GINGERBREAD = 'gingerbread',
  PENGUIN = 'penguin',
  RUBI = 'rubi',
  TEDDY = 'teddy',
}

const PAGE_CARD_COUNT = 4;
const elfPage = { height: 1317, width: 1003 } as const;
const scenePage = { height: 900, width: 720 } as const;
const friendCrops = {
  bunnySnowmanBunny: {
    bottom: 829,
    drawingId: 'bunny-snowman',
    left: 117,
    page: scenePage,
    right: 237,
    top: 627,
  },
  candyLandGingerbread: {
    bottom: 776,
    drawingId: 'candy-land',
    left: 455,
    page: scenePage,
    right: 585,
    top: 645,
  },
  cardinalsBunny: {
    bottom: 887,
    drawingId: 'cardinals',
    left: 228,
    page: scenePage,
    right: 302,
    top: 758,
  },
  elf: { bottom: 1160, drawingId: 'elf', left: 100, page: elfPage, right: 880, top: 130 },
  penguin: { bottom: 812, drawingId: 'penguin', left: 0, page: scenePage, right: 720, top: 212 },
  polarBearBunnies: {
    bottom: 877,
    drawingId: 'polar-bear',
    left: 82,
    page: scenePage,
    right: 271,
    top: 708,
  },
  teddy: { bottom: 822, drawingId: 'teddy', left: 172, page: scenePage, right: 720, top: 108 },
} as const;
const greetingCards = [
  {
    art: linePoseArt('rubi-01'),
    character: CardCharacter.RUBI,
    greeting: bookCopy.text.crispimMailGreetingMerryChristmas,
  },
  {
    art: linePoseArt('crispim-07'),
    character: CardCharacter.CRISPIM,
    greeting: bookCopy.text.crispimMailGreetingHoHoHo,
  },
  {
    art: linePoseArt('algodao-04'),
    character: CardCharacter.ALGODAO,
    greeting: bookCopy.text.crispimMailGreetingJoy,
  },
  {
    art: pageCropArt(friendCrops.teddy),
    character: CardCharacter.TEDDY,
    greeting: bookCopy.text.crispimMailGreetingHug,
  },
  {
    art: pageCropArt(friendCrops.elf),
    character: CardCharacter.ELF,
    greeting: bookCopy.text.crispimMailGreetingGlad,
  },
  {
    art: linePoseArt('rubi-04'),
    character: CardCharacter.RUBI,
    greeting: bookCopy.text.crispimMailGreetingHappyHolidays,
  },
  {
    art: linePoseArt('crispim-08'),
    character: CardCharacter.CRISPIM,
    greeting: bookCopy.text.crispimMailGreetingGift,
  },
  {
    art: pageCropArt(friendCrops.polarBearBunnies),
    character: CardCharacter.BUNNIES,
    greeting: bookCopy.text.crispimMailGreetingTogether,
  },
  {
    art: pageCropArt(friendCrops.candyLandGingerbread),
    character: CardCharacter.GINGERBREAD,
    greeting: bookCopy.text.crispimMailGreetingSweet,
  },
  {
    art: linePoseArt('algodao-02'),
    character: CardCharacter.ALGODAO,
    greeting: bookCopy.text.crispimMailGreetingLight,
  },
  {
    art: pageCropArt(friendCrops.bunnySnowmanBunny),
    character: CardCharacter.BUNNIES,
    greeting: bookCopy.text.crispimMailGreetingLove,
  },
  {
    art: linePoseArt('crispim-09'),
    character: CardCharacter.CRISPIM,
    greeting: bookCopy.text.crispimMailGreetingMagic,
  },
  {
    art: linePoseArt('algodao-05'),
    character: CardCharacter.ALGODAO,
    greeting: bookCopy.text.crispimMailGreetingShine,
  },
  {
    art: pageCropArt(friendCrops.cardinalsBunny),
    character: CardCharacter.BUNNIES,
    greeting: bookCopy.text.crispimMailGreetingKiss,
  },
  {
    art: linePoseArt('rubi-07'),
    character: CardCharacter.RUBI,
    greeting: bookCopy.text.crispimMailGreetingDreams,
  },
  {
    art: pageCropArt(friendCrops.penguin),
    character: CardCharacter.PENGUIN,
    greeting: bookCopy.text.crispimMailGreetingNewYear,
  },
] as const;
export const greetingCardCount = greetingCards.length;

export function greetingCardPages(assets: CrispimMailAssets): ReadonlyArray<KitPage> {
  return pageGroups(greetingCards, PAGE_CARD_COUNT).map((cards) => ({
    content: `<div class="greeting-grid">${cards.map((card) => greetingCardHtml(assets, card)).join('')}</div>`,
    title: bookCopy.text.crispimMailColoringPageTitle,
  }));
}

function greetingCardHtml(
  assets: CrispimMailAssets,
  { art, character, greeting }: GreetingCard,
): string {
  return `<div class="greeting-card" data-character="${character}"><div class="greeting-frame"><p class="greeting-text">${escapeHtml(greeting)}</p><div class="greeting-art">${art(assets)}</div>${nameLinesHtml()}</div></div>`;
}

function linePoseArt(pose: string): CardArt {
  return (assets) => `<img alt="" src="${linePoseUrl(assets, pose)}">`;
}

function pageCropArt(crop: PageCrop): CardArt {
  return (assets) => pageCropHtml(assets, crop);
}

type CardArt = (assets: CrispimMailAssets) => string;

type GreetingCard = { art: CardArt; character: CardCharacter; greeting: string };
