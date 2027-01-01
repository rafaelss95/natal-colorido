import { SpriteName } from '#drawing/sprites/sprite';

export const pageSpriteSources = [
  {
    color: 'originals/characters/algodao-color.svg',
    droppedPatterns: [
      /<path d="M0 262 Q120 242 240 262 V300 H0 Z"[^>]*><\/path>/gsu,
      /<g stroke-width="2">(?:<line [^>]*\/>){3}<\/g>/gsu,
    ],
    line: 'originals/characters/algodao.svg',
    name: SpriteName.ALGODAO,
    registration: {
      scaleX: 1.001644,
      scaleY: 1.000524,
      skewX: 0.000005,
      skewY: 0.000058,
      translateX: -0.2006,
      translateY: -0.0977,
    },
  },
] as const;
