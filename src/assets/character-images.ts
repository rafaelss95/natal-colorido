import type { ImageMetadata } from 'astro';
import algodaoPortrait from '#assets/characters/algodao.webp';
import crispimPortrait from '#assets/characters/crispim.webp';
import melPortrait from '#assets/characters/mel.webp';
import picolePortrait from '#assets/characters/picole.webp';
import rubiPortrait from '#assets/characters/rubi.webp';
import { StoryCharacter } from '#source/story-character';

export const characterImages: Readonly<Record<StoryCharacter, ImageMetadata>> = {
  [StoryCharacter.ALGODAO]: algodaoPortrait,
  [StoryCharacter.CRISPIM]: crispimPortrait,
  [StoryCharacter.MEL]: melPortrait,
  [StoryCharacter.PICOLE]: picolePortrait,
  [StoryCharacter.RUBI]: rubiPortrait,
};
