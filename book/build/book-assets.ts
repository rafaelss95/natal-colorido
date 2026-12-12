import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const POSTER_FILE_NAME = 'paint-by-number-poster.jpg';

export function artUrl({ artFolder }: Pick<BookAssets, 'artFolder'>, name: string): string {
  return pathToFileURL(join(artFolder, `${name}.svg`)).href;
}

export function colorVariant(drawingId: string): string {
  return `${drawingId}-color`;
}

export function posterUrl({ artFolder }: BookAssets): string {
  return pathToFileURL(join(artFolder, '..', '..', 'src', 'assets', 'videos', POSTER_FILE_NAME))
    .href;
}

export function solvedUrl({ solvedFolder }: BookAssets, drawingId: string): string {
  return pathToFileURL(join(solvedFolder, `${drawingId}.jpg`)).href;
}

export function thumbnailUrl({ thumbnailFolder }: BookAssets, variant: string): string {
  return pathToFileURL(join(thumbnailFolder, `${variant}.jpg`)).href;
}

export type BookAssets = { artFolder: string; solvedFolder: string; thumbnailFolder: string };
