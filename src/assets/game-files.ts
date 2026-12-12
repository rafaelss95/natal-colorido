import type { ImageMetadata } from 'astro';

const dataUrls = import.meta.glob<string>('/src/assets/game/*.json', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
});
const inkUrls = import.meta.glob<string>('/src/assets/game/*-ink.webp', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
});
const mapUrls = import.meta.glob<string>('/src/assets/game/*-map.png', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
});
const thumbImages = import.meta.glob<ImageMetadata>('/src/assets/game/*-thumb.webp', {
  eager: true,
  import: 'default',
});

export function gameFiles(id: string): GameFiles {
  const folder = '/src/assets/game/';
  const thumb = thumbImages[`${folder}${id}-thumb.webp`];
  const files = {
    data: dataUrls[`${folder}${id}.json`],
    ink: inkUrls[`${folder}${id}-ink.webp`],
    map: mapUrls[`${folder}${id}-map.png`],
  };
  if (thumb == null || files.data == null || files.ink == null || files.map == null) {
    throw new Error(`Missing game files for ${id}`);
  }
  return { data: files.data, ink: files.ink, map: files.map, thumb };
}

export type GameFiles = { data: string; ink: string; map: string; thumb: ImageMetadata };
