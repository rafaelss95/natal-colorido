import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Drawing } from '#drawing/kit/drawing.ts';
import type { PageText } from '#drawing/kit/save-drawing.ts';
import type { SpriteSource } from '#drawing/sprites/sprite.ts';
import { bookPaths } from '#drawing/book-paths.ts';
import { renderDrawing } from '#drawing/kit/render.ts';
import { Version } from '#drawing/kit/version.ts';
import { drawBells } from '#drawing/scenes/bells.ts';
import { drawBigStocking } from '#drawing/scenes/big-stocking.ts';
import { drawBonusAdvent } from '#drawing/scenes/bonus-advent.ts';
import { drawBonusCertificate } from '#drawing/scenes/bonus-certificate.ts';
import { drawBonusOwner } from '#drawing/scenes/bonus-owner.ts';
import { drawBunnySnowman } from '#drawing/scenes/bunny-snowman.ts';
import { drawCabinNight } from '#drawing/scenes/cabin-night.ts';
import { drawCandyLand } from '#drawing/scenes/candy-land.ts';
import { drawCardinals } from '#drawing/scenes/cardinals.ts';
import { drawClothesline } from '#drawing/scenes/clothesline.ts';
import { drawCocoaTable } from '#drawing/scenes/cocoa-table.ts';
import { drawCookies } from '#drawing/scenes/cookies.ts';
import { drawEnrichedNativity } from '#drawing/scenes/enriched-nativity.ts';
import { drawEnrichedSleigh } from '#drawing/scenes/enriched-sleigh.ts';
import { drawFireplace } from '#drawing/scenes/fireplace.ts';
import { drawFoxForest } from '#drawing/scenes/fox-forest.ts';
import { drawFrontDoor } from '#drawing/scenes/front-door.ts';
import { drawGiftPile } from '#drawing/scenes/gift-pile.ts';
import { drawGingerbreadFamily } from '#drawing/scenes/gingerbread-family.ts';
import { drawGingerbreadHouse } from '#drawing/scenes/gingerbread-house.ts';
import { drawIgloo } from '#drawing/scenes/igloo.ts';
import { drawKittenGift } from '#drawing/scenes/kitten-gift.ts';
import { drawLivingRoom } from '#drawing/scenes/living-room.ts';
import { drawNutcracker } from '#drawing/scenes/nutcracker.ts';
import { drawOrnaments } from '#drawing/scenes/ornaments.ts';
import { drawOwlMoon } from '#drawing/scenes/owl-moon.ts';
import { drawPenguin } from '#drawing/scenes/penguin.ts';
import { drawPolarBear } from '#drawing/scenes/polar-bear.ts';
import { drawPuppyStocking } from '#drawing/scenes/puppy-stocking.ts';
import { drawReindeerForest } from '#drawing/scenes/reindeer-forest.ts';
import { drawRooftops } from '#drawing/scenes/rooftops.ts';
import { drawSantaLetters } from '#drawing/scenes/santa-letters.ts';
import { drawSantaSack } from '#drawing/scenes/santa-sack.ts';
import { drawSnowGlobe } from '#drawing/scenes/snow-globe.ts';
import { drawSnowflakeMandala } from '#drawing/scenes/snowflake-mandala.ts';
import { drawSnowmanFamily } from '#drawing/scenes/snowman-family.ts';
import { drawSnowman } from '#drawing/scenes/snowman.ts';
import { drawTeddy } from '#drawing/scenes/teddy.ts';
import { drawTrain } from '#drawing/scenes/train.ts';
import { drawTreeFriends } from '#drawing/scenes/tree-friends.ts';
import { drawVillage } from '#drawing/scenes/village.ts';
import { drawWorkshop } from '#drawing/scenes/workshop.ts';
import { SpriteName } from '#drawing/sprites/sprite.ts';

const ORIGINAL_BASE_FOLDER = 'pages-svg-base';
export const bookPages = [
  scene('gingerbread-house', () => drawGingerbreadHouse()),
  scene('penguin', () => drawPenguin()),
  scene('fireplace', () => drawFireplace()),
  scene('train', () => drawTrain()),
  scene('cookies', () => drawCookies()),
  scene('teddy', () => drawTeddy()),
  scene('workshop', (sprites) => drawWorkshop(sprites), [SpriteName.CRISPIM_03]),
  scene('snowman-family', (sprites) => drawSnowmanFamily(sprites), [SpriteName.ALGODAO_01]),
  scene('reindeer-forest', (sprites) => drawReindeerForest(sprites), [SpriteName.RUBI_05]),
  scene('living-room', () => drawLivingRoom()),
  scene('village', (sprites) => drawVillage(sprites), [SpriteName.ALGODAO_06]),
  scene('polar-bear', (sprites) => drawPolarBear(sprites), [SpriteName.ALGODAO_07]),
  scene('fox-forest', () => drawFoxForest()),
  scene('owl-moon', () => drawOwlMoon()),
  scene('front-door', (sprites) => drawFrontDoor(sprites), [SpriteName.ALGODAO_03]),
  scene('cocoa-table', () => drawCocoaTable()),
  scene('ornaments', () => drawOrnaments()),
  scene('gift-pile', () => drawGiftPile()),
  scene('big-stocking', () => drawBigStocking()),
  scene('rooftops', (sprites) => drawRooftops(sprites), [
    SpriteName.RUBI_02,
    SpriteName.CRISPIM_09,
  ]),
  scene('nutcracker', () => drawNutcracker()),
  scene('tree-friends', (sprites) => drawTreeFriends(sprites), [
    SpriteName.RUBI_06,
    SpriteName.ALGODAO_02,
  ]),
  scene('bunny-snowman', (sprites) => drawBunnySnowman(sprites), [SpriteName.ALGODAO_08]),
  scene('cardinals', () => drawCardinals()),
  scene('igloo', () => drawIgloo()),
  scene('candy-land', () => drawCandyLand()),
  scene('bells', () => drawBells()),
  scene('kitten-gift', () => drawKittenGift()),
  scene('puppy-stocking', () => drawPuppyStocking()),
  scene('snow-globe', (sprites) => drawSnowGlobe(sprites), [SpriteName.ALGODAO_04]),
  scene('cabin-night', (sprites) => drawCabinNight(sprites), [SpriteName.ALGODAO_05]),
  scene('santa-letters', (sprites) => drawSantaLetters(sprites), [SpriteName.CRISPIM_01]),
  scene('santa-sack', () => drawSantaSack()),
  scene('clothesline', (sprites) => drawClothesline(sprites), [SpriteName.ALGODAO_09]),
  scene('gingerbread-family', () => drawGingerbreadFamily()),
  scene('snowflake-mandala', () => drawSnowflakeMandala()),
  scene('bonus-owner', (sprites) => drawBonusOwner(sprites), [
    SpriteName.CRISPIM_07,
    SpriteName.RUBI_01,
    SpriteName.ALGODAO,
  ]),
  scene('bonus-certificate', (sprites) => drawBonusCertificate(sprites), [SpriteName.CRISPIM_08]),
  scene('bonus-advent', () => drawBonusAdvent()),
  scene('snowman', (sprites) => drawSnowman(sprites), [SpriteName.ALGODAO]),
  { name: 'nativity', render: () => drawEnrichedNativity(readOriginal('nativity')), sprites: [] },
  {
    name: 'sleigh',
    render: (sprites: SpriteSource) => drawEnrichedSleigh(sprites, readOriginal('sleigh')),
    sprites: [SpriteName.ALGODAO],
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
    render: (source) => {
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
