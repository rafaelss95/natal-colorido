const artCardWidthsInPixels = { large: 400, medium: 300, small: 200 } as const;
const artThumbWidthsInPixels = { large: 160, small: 80 } as const;
const heroProductWidthsInPixels = { large: 360, medium: 240, small: 120 } as const;
const samplePhotoWidthsInPixels = { large: 640, medium: 480, small: 320, tiny: 240 } as const;
export const ART_IMAGE_QUALITY_PERCENT = 70;
export const artCardSizing = {
  sizes: '13rem',
  widths: [artCardWidthsInPixels.small, artCardWidthsInPixels.medium, artCardWidthsInPixels.large],
} as const satisfies ImageSizing;
export const artThumbSizing = {
  sizes: '3rem',
  widths: [artThumbWidthsInPixels.small, artThumbWidthsInPixels.large],
} as const satisfies ImageSizing;
export const heroProductSizing = {
  sizes: '7.125rem',
  widths: [
    heroProductWidthsInPixels.small,
    heroProductWidthsInPixels.medium,
    heroProductWidthsInPixels.large,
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
