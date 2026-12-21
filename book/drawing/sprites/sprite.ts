export enum SpriteName {
  ALGODAO = 'algodao',
  ALGODAO_BIRD = 'algodao-bird',
  ALGODAO_BROOM = 'algodao-broom',
  ALGODAO_CANDY_CANE = 'algodao-candy-cane',
  ALGODAO_DRUM = 'algodao-drum',
  ALGODAO_GIFT = 'algodao-gift',
  ALGODAO_JUGGLING = 'algodao-juggling',
  ALGODAO_ORNAMENT = 'algodao-ornament',
  ALGODAO_STAR = 'algodao-star',
  ALGODAO_TIPPING_HAT = 'algodao-tipping-hat',
  CRISPIM = 'crispim',
  CRISPIM_KNEELING_WITH_GIFT = 'crispim-kneeling-with-gift',
  CRISPIM_PACKING_SACK = 'crispim-packing-sack',
  CRISPIM_RINGING_BELL = 'crispim-ringing-bell',
  CRISPIM_SLEDDING = 'crispim-sledding',
  CRISPIM_WALKING_WITH_SACK = 'crispim-walking-with-sack',
  RUBI = 'rubi',
  RUBI_LEAPING = 'rubi-leaping',
  RUBI_ORNAMENT = 'rubi-ornament',
  RUBI_PRANCING = 'rubi-prancing',
  RUBI_SITTING = 'rubi-sitting',
  RUBI_SNIFFING_STAR = 'rubi-sniffing-star',
  SLEIGH = 'sleigh',
}

export type Sprite = { bounds: SpriteBounds; color: string; line: string };

export type SpriteBounds = { height: number; left: number; top: number; width: number };

export type SpriteSource = (name: SpriteName) => Sprite;
