const CLIP_PATH_PATTERN = /<clipPath(?<attributes>[^>]*)>(?<content>.*?)<\/clipPath>/gsu;

export function clipPaths(text: string): ReadonlyArray<ClipPath> {
  return Array.from(text.matchAll(CLIP_PATH_PATTERN), ({ groups }) => ({
    attributes: groups?.attributes?.trim() ?? '',
    content: groups?.content ?? '',
  }));
}

type ClipPath = { attributes: string; content: string };
