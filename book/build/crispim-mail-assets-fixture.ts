import type { CrispimMailAssets } from '#build/crispim-mail-assets';

export const assets = {
  artFolder: '/book/art',
  colorPoseFolder: '/work/poses',
  linePoseFolder: '/book/originals/sheet',
} as const satisfies CrispimMailAssets;
