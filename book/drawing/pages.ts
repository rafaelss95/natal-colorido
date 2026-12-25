import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Drawing } from '#drawing/kit/drawing';
import type { PageText } from '#drawing/kit/save-drawing';
import type { SpriteSource } from '#drawing/sprites/sprite';
import { bookPaths } from '#drawing/book-paths';
import { renderDrawing } from '#drawing/kit/render';
import { Version } from '#drawing/kit/version';
import { drawBells } from '#drawing/scenes/bells';
import { drawBigStocking } from '#drawing/scenes/big-stocking';
import { drawBonusAdvent } from '#drawing/scenes/bonus-advent';
import { drawBonusCertificate } from '#drawing/scenes/bonus-certificate';
import { drawBonusOwner } from '#drawing/scenes/bonus-owner';
import { drawBunnySnowman } from '#drawing/scenes/bunny-snowman';
import { drawCabinNight } from '#drawing/scenes/cabin-night';
import { drawCandyLand } from '#drawing/scenes/candy-land';
import { drawCardinals } from '#drawing/scenes/cardinals';
import { drawClothesline } from '#drawing/scenes/clothesline';
import { drawCocoaTable } from '#drawing/scenes/cocoa-table';
import { drawCookies } from '#drawing/scenes/cookies';
import { drawEnrichedNativity } from '#drawing/scenes/enriched-nativity';
import { drawEnrichedSleigh } from '#drawing/scenes/enriched-sleigh';
import { drawFireplace } from '#drawing/scenes/fireplace';
import { drawFoxForest } from '#drawing/scenes/fox-forest';
import { drawFrontDoor } from '#drawing/scenes/front-door';
import { drawGiftPile } from '#drawing/scenes/gift-pile';
import { drawGingerbreadFamily } from '#drawing/scenes/gingerbread-family';
import { drawGingerbreadHouse } from '#drawing/scenes/gingerbread-house';
import { drawIgloo } from '#drawing/scenes/igloo';
import { drawKittenGift } from '#drawing/scenes/kitten-gift';
import { drawLivingRoom } from '#drawing/scenes/living-room';
import { drawNutcracker } from '#drawing/scenes/nutcracker';
import { drawOrnaments } from '#drawing/scenes/ornaments';
import { drawOwlMoon } from '#drawing/scenes/owl-moon';
import { drawPenguin } from '#drawing/scenes/penguin';
import { drawPolarBear } from '#drawing/scenes/polar-bear';
import { drawPuppyStocking } from '#drawing/scenes/puppy-stocking';
import { drawReindeerForest } from '#drawing/scenes/reindeer-forest';
import { drawRooftops } from '#drawing/scenes/rooftops';
import { drawSantaLetters } from '#drawing/scenes/santa-letters';
import { drawSantaSack } from '#drawing/scenes/santa-sack';
import { drawSnowGlobe } from '#drawing/scenes/snow-globe';
import { drawSnowflakeMandala } from '#drawing/scenes/snowflake-mandala';
import { drawSnowman } from '#drawing/scenes/snowman';
import { drawSnowmanFamily } from '#drawing/scenes/snowman-family';
import { drawTeddy } from '#drawing/scenes/teddy';
import { drawTrain } from '#drawing/scenes/train';
import { drawTreeFriends } from '#drawing/scenes/tree-friends';
import { drawVillage } from '#drawing/scenes/village';
import { drawWorkshop } from '#drawing/scenes/workshop';
import { SpriteName } from '#drawing/sprites/sprite';

const ORIGINAL_BASE_FOLDER = 'base-pages';
export const bookPages = [
  scene('gingerbread-house', () => drawGingerbreadHouse()),
  scene('penguin', () => drawPenguin()),
  scene('fireplace', () => drawFireplace()),
  scene('train', () => drawTrain()),
  scene('cookies', () => drawCookies()),
  scene('teddy', () => drawTeddy()),
  scene('workshop', (sprites) => drawWorkshop(sprites), [SpriteName.CRISPIM_KNEELING_WITH_GIFT]),
  scene('snowman-family', (sprites) => drawSnowmanFamily(sprites), [SpriteName.ALGODAO_BIRD]),
  scene('reindeer-forest', (sprites) => drawReindeerForest(sprites), [
    SpriteName.RUBI_SNIFFING_STAR,
  ]),
  scene('living-room', () => drawLivingRoom()),
  scene('village', (sprites) => drawVillage(sprites), [SpriteName.ALGODAO_BROOM]),
  scene('polar-bear', (sprites) => drawPolarBear(sprites), [SpriteName.ALGODAO_DRUM]),
  scene('fox-forest', () => drawFoxForest()),
  scene('owl-moon', () => drawOwlMoon()),
  scene('front-door', (sprites) => drawFrontDoor(sprites), [SpriteName.ALGODAO_GIFT]),
  scene('cocoa-table', () => drawCocoaTable()),
  scene('ornaments', () => drawOrnaments()),
  scene('gift-pile', () => drawGiftPile()),
  scene('big-stocking', () => drawBigStocking()),
  scene('rooftops', (sprites) => drawRooftops(sprites), [SpriteName.CRISPIM_WALKING_WITH_SACK]),
  scene('nutcracker', () => drawNutcracker()),
  scene('tree-friends', (sprites) => drawTreeFriends(sprites), [
    SpriteName.RUBI_PRANCING,
    SpriteName.ALGODAO_ORNAMENT,
  ]),
  scene('bunny-snowman', (sprites) => drawBunnySnowman(sprites), [SpriteName.ALGODAO_TIPPING_HAT]),
  scene('cardinals', () => drawCardinals()),
  scene('igloo', () => drawIgloo()),
  scene('candy-land', () => drawCandyLand()),
  scene('bells', () => drawBells()),
  scene('kitten-gift', () => drawKittenGift()),
  scene('puppy-stocking', () => drawPuppyStocking()),
  scene('snow-globe', (sprites) => drawSnowGlobe(sprites), [SpriteName.ALGODAO_JUGGLING]),
  scene('cabin-night', (sprites) => drawCabinNight(sprites), [SpriteName.ALGODAO_STAR]),
  scene('santa-letters', (sprites) => drawSantaLetters(sprites), [
    SpriteName.CRISPIM_WALKING_WITH_SACK,
  ]),
  scene('santa-sack', () => drawSantaSack()),
  scene('clothesline', (sprites) => drawClothesline(sprites), [SpriteName.ALGODAO_CANDY_CANE]),
  scene('gingerbread-family', () => drawGingerbreadFamily()),
  scene('snowflake-mandala', () => drawSnowflakeMandala()),
  scene('bonus-owner', (sprites) => drawBonusOwner(sprites), [
    SpriteName.CRISPIM_RINGING_BELL,
    SpriteName.RUBI_SITTING,
    SpriteName.ALGODAO,
  ]),
  scene('bonus-certificate', (sprites) => drawBonusCertificate(sprites), [
    SpriteName.CRISPIM_PACKING_SACK,
  ]),
  scene('bonus-advent', () => drawBonusAdvent()),
  scene('snowman', (sprites) => drawSnowman(sprites), [SpriteName.ALGODAO]),
  {
    name: 'nativity',
    render: (): PageText => drawEnrichedNativity(readOriginal('nativity')),
    sprites: [],
  },
  {
    name: 'sleigh',
    render: (sprites: SpriteSource): PageText =>
      drawEnrichedSleigh(sprites, readOriginal('sleigh')),
    sprites: [SpriteName.ALGODAO, SpriteName.RUBI_LEAPING],
  },
] as const;

function readOriginal(name: string): PageText {
  const folder = join(bookPaths.originals, ORIGINAL_BASE_FOLDER);
  return {
    color: readFileSync(join(folder, `${name}-color.svg`), 'utf8'),
    line: readFileSync(join(folder, `${name}.svg`), 'utf8'),
  };
}

function scene(
  name: string,
  draw: (sprites: SpriteSource) => Drawing,
  sprites: ReadonlyArray<SpriteName> = [],
): BookPage {
  return {
    name,
    render: (source): PageText => {
      const drawing = draw(source);
      return {
        color: renderDrawing(drawing, Version.COLOR),
        line: renderDrawing(drawing, Version.LINE),
      };
    },
    sprites,
  };
}

export type BookPage = {
  name: string;
  render: (sprites: SpriteSource) => PageText;
  sprites: ReadonlyArray<SpriteName>;
};
