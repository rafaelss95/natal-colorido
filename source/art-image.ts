const artCardWidthsInPixels = { large: 400, medium: 300, small: 200 } as const;
const artThumbWidthsInPixels = { large: 160, small: 80 } as const;
const bookPageWidthsInPixels = { large: 768, medium: 480, small: 360 } as const;
const deviceFrameWidthsInPixels = { large: 600, small: 300 } as const;
const exitPhotoWidthsInPixels = { large: 768, medium: 512, small: 256 } as const;
const gameThumbWidthsInPixels = { large: 400, medium: 300, small: 200 } as const;
const loopVideoWidthsInPixels = { large: 720, medium: 560, small: 420, tiny: 300 } as const;
const productPairWidthsInPixels = { large: 600, medium: 400, small: 200 } as const;
const samplePhotoWidthsInPixels = { large: 640, medium: 480, small: 320, tiny: 240 } as const;
export const ART_IMAGE_QUALITY_PERCENT = 70;
export const AVIF_IMAGE_QUALITY_PERCENT = 51;
export const EMPTY_IMAGE_URL = "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'/%3E";
export const PHONE_MEDIA = '(width < 40rem)';
export const WIDER_THAN_PHONE_MEDIA = '(width >= 40rem)';
export const artCardSizing = {
  sizes: '13rem',
  widths: [artCardWidthsInPixels.small, artCardWidthsInPixels.medium, artCardWidthsInPixels.large],
} as const satisfies ImageSizing;
export const artThumbSizing = {
  sizes: '3rem',
  widths: [artThumbWidthsInPixels.small, artThumbWidthsInPixels.large],
} as const satisfies ImageSizing;
export const bookPageSizing = {
  sizes: '(min-width: 48rem) 28.5rem, calc(100vw - 2rem)',
  widths: [
    bookPageWidthsInPixels.small,
    bookPageWidthsInPixels.medium,
    bookPageWidthsInPixels.large,
  ],
} as const satisfies ImageSizing;
export const deviceFrameSizing = {
  sizes: '(min-width: 64rem) 16rem, 15rem',
  widths: [deviceFrameWidthsInPixels.small, deviceFrameWidthsInPixels.large],
} as const satisfies ImageSizing;
export const exitPhotoSizing = {
  sizes: '16rem',
  widths: [
    exitPhotoWidthsInPixels.small,
    exitPhotoWidthsInPixels.medium,
    exitPhotoWidthsInPixels.large,
  ],
} as const satisfies ImageSizing;
export const gameThumbSizing = {
  sizes: '(width >= 64rem) 16.5rem, (width >= 40rem) 12rem, 45vw',
  widths: [
    gameThumbWidthsInPixels.small,
    gameThumbWidthsInPixels.medium,
    gameThumbWidthsInPixels.large,
  ],
} as const satisfies ImageSizing;
export const loopVideoSizing = {
  sizes:
    '(min-width: 80rem) 25.5rem, (min-width: 64rem) 23.5rem, (min-width: 48rem) 15.5rem, min(21rem, calc(100vw - 6.75rem))',
  widths: [
    loopVideoWidthsInPixels.tiny,
    loopVideoWidthsInPixels.small,
    loopVideoWidthsInPixels.medium,
    loopVideoWidthsInPixels.large,
  ],
} as const satisfies ImageSizing;
export const productPairSizing = {
  sizes: 'calc((100vw - 2.75rem) / 1.8)',
  widths: [
    productPairWidthsInPixels.small,
    productPairWidthsInPixels.medium,
    productPairWidthsInPixels.large,
  ],
} as const satisfies ImageSizing;
export const samplePhotoSizing = {
  sizes:
    '(min-width: 80rem) 15rem, (min-width: 64rem) 13rem, (min-width: 48rem) 9rem, (min-width: 40rem) 17rem, 38vw',
  widths: [
    samplePhotoWidthsInPixels.tiny,
    samplePhotoWidthsInPixels.small,
    samplePhotoWidthsInPixels.medium,
    samplePhotoWidthsInPixels.large,
  ],
} as const satisfies ImageSizing;

export type ImageSizing = { sizes: string; widths: ReadonlyArray<number> };
