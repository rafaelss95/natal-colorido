export enum SpriteName {
  ALGODAO = 'algodao',
  ALGODAO_01 = 'algodao-01',
  ALGODAO_02 = 'algodao-02',
  ALGODAO_03 = 'algodao-03',
  ALGODAO_04 = 'algodao-04',
  ALGODAO_05 = 'algodao-05',
  ALGODAO_06 = 'algodao-06',
  ALGODAO_07 = 'algodao-07',
  ALGODAO_08 = 'algodao-08',
  ALGODAO_09 = 'algodao-09',
  CRISPIM = 'crispim',
  CRISPIM_01 = 'crispim-01',
  CRISPIM_02 = 'crispim-02',
  CRISPIM_03 = 'crispim-03',
  CRISPIM_07 = 'crispim-07',
  CRISPIM_08 = 'crispim-08',
  CRISPIM_09 = 'crispim-09',
  RUBI = 'rubi',
  RUBI_01 = 'rubi-01',
  RUBI_02 = 'rubi-02',
  RUBI_04 = 'rubi-04',
  RUBI_05 = 'rubi-05',
  RUBI_06 = 'rubi-06',
  SLEIGH = 'sleigh',
}

export type Sprite = { bounds: SpriteBounds; color: string; line: string };

type SpriteBounds = { height: number; left: number; top: number; width: number };

export type SpriteSource = (name: SpriteName) => Sprite;
