import { copy } from '#source/copy';
import { GAME_KEY } from '#source/game-key';
import { slug } from '#source/slug';

export enum DrawingLevel {
  DETAILED = 'detailed',
  SIMPLE = 'simple',
}

export const ALL_LEVELS_FILTER = 'all';
export const GAME_PATH = `/jogo/${GAME_KEY}/`;
export const NUMBERED_BOOK_FILE = 'book/delivered/pinte-por-numero.pdf';
export const NUMBERED_BOOK_PATH = `${GAME_PATH}pinte-por-numero.pdf`;
export const gameDrawings = [
  { id: 'crispim', level: DrawingLevel.SIMPLE, title: copy.text.drawingCrispim },
  {
    id: 'gingerbread-house',
    level: DrawingLevel.DETAILED,
    title: copy.text.drawingGingerbreadHouse,
  },
  { id: 'rubi', level: DrawingLevel.SIMPLE, title: copy.text.drawingRubi },
  { id: 'village', level: DrawingLevel.DETAILED, title: copy.text.drawingVillage },
  { id: 'snowman', level: DrawingLevel.SIMPLE, title: copy.text.drawingSnowman },
  { id: 'workshop', level: DrawingLevel.DETAILED, title: copy.text.drawingWorkshop },
  { id: 'teddy', level: DrawingLevel.SIMPLE, title: copy.text.drawingTeddy },
  { id: 'fireplace', level: DrawingLevel.DETAILED, title: copy.text.drawingFireplace },
  { id: 'sleigh', level: DrawingLevel.DETAILED, title: copy.text.drawingSleigh },
  { id: 'penguin', level: DrawingLevel.SIMPLE, title: copy.text.drawingPenguin },
  { id: 'tree-friends', level: DrawingLevel.DETAILED, title: copy.text.drawingTreeFriends },
  { id: 'cocoa', level: DrawingLevel.SIMPLE, title: copy.text.drawingCocoa },
  { id: 'train', level: DrawingLevel.DETAILED, title: copy.text.drawingTrain },
  { id: 'ornament', level: DrawingLevel.SIMPLE, title: copy.text.drawingOrnament },
  { id: 'reindeer-forest', level: DrawingLevel.DETAILED, title: copy.text.drawingReindeerForest },
  { id: 'kitten-gift', level: DrawingLevel.SIMPLE, title: copy.text.drawingKittenGift },
  { id: 'cookies', level: DrawingLevel.DETAILED, title: copy.text.drawingCookies },
  { id: 'stocking', level: DrawingLevel.SIMPLE, title: copy.text.drawingStocking },
  { id: 'living-room', level: DrawingLevel.DETAILED, title: copy.text.drawingLivingRoom },
  { id: 'bells', level: DrawingLevel.SIMPLE, title: copy.text.drawingBells },
  { id: 'snowman-family', level: DrawingLevel.DETAILED, title: copy.text.drawingSnowmanFamily },
  { id: 'elf', level: DrawingLevel.SIMPLE, title: copy.text.drawingElf },
  { id: 'polar-bear', level: DrawingLevel.DETAILED, title: copy.text.drawingPolarBear },
  { id: 'puppy-stocking', level: DrawingLevel.SIMPLE, title: copy.text.drawingPuppyStocking },
  { id: 'fox-forest', level: DrawingLevel.DETAILED, title: copy.text.drawingFoxForest },
  { id: 'tree', level: DrawingLevel.SIMPLE, title: copy.text.drawingTree },
  { id: 'owl-moon', level: DrawingLevel.DETAILED, title: copy.text.drawingOwlMoon },
  { id: 'big-stocking', level: DrawingLevel.SIMPLE, title: copy.text.drawingBigStocking },
  { id: 'front-door', level: DrawingLevel.DETAILED, title: copy.text.drawingFrontDoor },
  { id: 'wreath', level: DrawingLevel.SIMPLE, title: copy.text.drawingWreath },
  { id: 'cocoa-table', level: DrawingLevel.DETAILED, title: copy.text.drawingCocoaTable },
  { id: 'snow-globe', level: DrawingLevel.SIMPLE, title: copy.text.drawingSnowGlobe },
  { id: 'ornaments', level: DrawingLevel.DETAILED, title: copy.text.drawingOrnaments },
  { id: 'downhill', level: DrawingLevel.DETAILED, title: copy.text.drawingDownhill },
  { id: 'gift-pile', level: DrawingLevel.DETAILED, title: copy.text.drawingGiftPile },
  { id: 'nutcracker', level: DrawingLevel.SIMPLE, title: copy.text.drawingNutcracker },
  { id: 'rooftops', level: DrawingLevel.DETAILED, title: copy.text.drawingRooftops },
  { id: 'nativity', level: DrawingLevel.DETAILED, title: copy.text.drawingNativity },
  { id: 'bunny-snowman', level: DrawingLevel.DETAILED, title: copy.text.drawingBunnySnowman },
  { id: 'cardinals', level: DrawingLevel.DETAILED, title: copy.text.drawingCardinals },
  { id: 'igloo', level: DrawingLevel.DETAILED, title: copy.text.drawingIgloo },
  { id: 'candy-land', level: DrawingLevel.DETAILED, title: copy.text.drawingCandyLand },
  { id: 'cabin-night', level: DrawingLevel.DETAILED, title: copy.text.drawingCabinNight },
  { id: 'santa-letters', level: DrawingLevel.DETAILED, title: copy.text.drawingSantaLetters },
  { id: 'santa-sack', level: DrawingLevel.DETAILED, title: copy.text.drawingSantaSack },
  { id: 'clothesline', level: DrawingLevel.DETAILED, title: copy.text.drawingClothesline },
  {
    id: 'gingerbread-family',
    level: DrawingLevel.DETAILED,
    title: copy.text.drawingGingerbreadFamily,
  },
  {
    id: 'snowflake-mandala',
    level: DrawingLevel.DETAILED,
    title: copy.text.drawingSnowflakeMandala,
  },
] as const;

export const drawingRoutes = gameDrawings.map(({ id, title }) => ({ id, slug: slug(title) }));

export function drawingLevelOf(text: string | undefined): DrawingLevel | null {
  return Object.values(DrawingLevel).find((level) => level === text) ?? null;
}

export function otherDrawingLevel(level: DrawingLevel): DrawingLevel {
  switch (level) {
    case DrawingLevel.DETAILED:
      return DrawingLevel.SIMPLE;
    case DrawingLevel.SIMPLE:
      return DrawingLevel.DETAILED;
  }
}
