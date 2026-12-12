import { bookCopy } from '#source/copy.ts';

const HALF_RATIO = 0.5;
const PAGE_ASPECT_RATIO = 1.25;
const PERCENT_SCALE = 100;
const POSITION_FRACTION_DIGIT_COUNT = 2;
export const castMembers = [
  {
    centerColumnRatio: 0.45,
    centerRowRatio: 0.32,
    drawingId: 'crispim',
    name: bookCopy.text.bookCharacterCrispimName,
    role: bookCopy.text.bookCharacterCrispimRole,
    widthRatio: 0.62,
  },
  {
    centerColumnRatio: 0.52,
    centerRowRatio: 0.38,
    drawingId: 'rubi',
    name: bookCopy.text.bookCharacterRubiName,
    role: bookCopy.text.bookCharacterRubiRole,
    widthRatio: 0.68,
  },
  {
    centerColumnRatio: 0.5,
    centerRowRatio: 0.3,
    drawingId: 'snowman',
    name: bookCopy.text.bookCharacterAlgodaoName,
    role: bookCopy.text.bookCharacterAlgodaoRole,
    widthRatio: 0.62,
  },
  {
    centerColumnRatio: 0.65,
    centerRowRatio: 0.72,
    drawingId: 'snowman-family',
    name: bookCopy.text.bookCharacterFloquinhoName,
    role: bookCopy.text.bookCharacterFloquinhoRole,
    widthRatio: 0.37,
  },
  {
    centerColumnRatio: 0.45,
    centerRowRatio: 0.42,
    drawingId: 'teddy',
    name: bookCopy.text.bookCharacterMelName,
    role: bookCopy.text.bookCharacterMelRole,
    widthRatio: 0.78,
  },
  {
    centerColumnRatio: 0.5,
    centerRowRatio: 0.45,
    drawingId: 'penguin',
    name: bookCopy.text.bookCharacterPicoleName,
    role: bookCopy.text.bookCharacterPicoleRole,
    widthRatio: 0.68,
  },
  {
    centerColumnRatio: 0.5,
    centerRowRatio: 0.5,
    drawingId: 'kitten-gift',
    name: bookCopy.text.bookCharacterNoveloName,
    role: bookCopy.text.bookCharacterNoveloRole,
    widthRatio: 0.5,
  },
  {
    centerColumnRatio: 0.58,
    centerRowRatio: 0.38,
    drawingId: 'elf',
    name: bookCopy.text.bookCharacterTicoName,
    role: bookCopy.text.bookCharacterTicoRole,
    widthRatio: 0.66,
  },
  {
    centerColumnRatio: 0.84,
    centerRowRatio: 0.765,
    drawingId: 'igloo',
    name: bookCopy.text.bookCharacterPolvilhoName,
    role: bookCopy.text.bookCharacterPolvilhoRole,
    widthRatio: 0.33,
  },
  {
    centerColumnRatio: 0.55,
    centerRowRatio: 0.69,
    drawingId: 'puppy-stocking',
    name: bookCopy.text.bookCharacterPipocaName,
    role: bookCopy.text.bookCharacterPipocaRole,
    widthRatio: 0.48,
  },
  {
    centerColumnRatio: 0.4,
    centerRowRatio: 0.72,
    drawingId: 'fox-forest',
    name: bookCopy.text.bookCharacterCanelaName,
    role: bookCopy.text.bookCharacterCanelaRole,
    widthRatio: 0.45,
  },
  {
    centerColumnRatio: 0.5,
    centerRowRatio: 0.32,
    drawingId: 'nutcracker',
    name: bookCopy.text.bookCharacterNozinhoName,
    role: bookCopy.text.bookCharacterNozinhoRole,
    widthRatio: 0.55,
  },
  {
    centerColumnRatio: 0.8,
    centerRowRatio: 0.74,
    drawingId: 'gingerbread-house',
    name: bookCopy.text.bookCharacterGengibrinhoName,
    role: bookCopy.text.bookCharacterGengibrinhoRole,
    widthRatio: 0.38,
  },
  {
    centerColumnRatio: 0.45,
    centerRowRatio: 0.48,
    drawingId: 'owl-moon',
    name: bookCopy.text.bookCharacterJujuPlumaName,
    role: bookCopy.text.bookCharacterJujuPlumaRole,
    widthRatio: 0.7,
  },
  {
    centerColumnRatio: 0.225,
    centerRowRatio: 0.85,
    drawingId: 'polar-bear',
    name: bookCopy.text.bookCharacterPompomPacocaName,
    role: bookCopy.text.bookCharacterPompomPacocaRole,
    widthRatio: 0.34,
  },
  {
    centerColumnRatio: 0.6,
    centerRowRatio: 0.43,
    drawingId: 'cardinals',
    name: bookCopy.text.bookCharacterPitangaAcerolaName,
    role: bookCopy.text.bookCharacterPitangaAcerolaRole,
    widthRatio: 0.7,
  },
] as const;

export function portraitPlacement({
  centerColumnRatio,
  centerRowRatio,
  widthRatio,
}: PortraitFrame): PortraitPlacement {
  const left = (-(centerColumnRatio - widthRatio * HALF_RATIO) / widthRatio) * PERCENT_SCALE;
  const top = -((centerRowRatio * PAGE_ASPECT_RATIO) / widthRatio - HALF_RATIO) * PERCENT_SCALE;
  const width = PERCENT_SCALE / widthRatio;
  return {
    left: `${left.toFixed(POSITION_FRACTION_DIGIT_COUNT)}%`,
    top: `${top.toFixed(POSITION_FRACTION_DIGIT_COUNT)}%`,
    width: `${width.toFixed(POSITION_FRACTION_DIGIT_COUNT)}%`,
  };
}

type PortraitFrame = { centerColumnRatio: number; centerRowRatio: number; widthRatio: number };

type PortraitPlacement = { left: string; top: string; width: string };
