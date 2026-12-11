const rawWidthMediaPattern = /@media\b[^{;]*(?:\((?:max|min)-width\s*:|\bwidth\s*[<>]=?)/iu;

export function breakpointProblems(filePath: string, style: string): ReadonlyArray<string> {
  if (!rawWidthMediaPattern.test(style)) {
    return [];
  }
  return [`${filePath} uses a raw width media query instead of a named @custom-media breakpoint`];
}
