export const sitePaths = ['/', '/privacidade/'] as const;

export function llmsText(origin: string, guide: LlmsGuide): string {
  const links = guide.pages.map(
    ({ description, path, title }) =>
      `- [${title}](${new URL(path, origin).href}): ${description}\n`,
  );
  return `# ${guide.title}\n\n> ${guide.summary}\n\n${guide.details}\n\n## ${guide.pagesTitle}\n\n${links.join('')}`;
}

export function robotsText(origin: string, isIndexable: boolean): string {
  const rule = isIndexable ? 'Allow: /' : 'Disallow: /';
  return `User-agent: *\n${rule}\n\nSitemap: ${new URL('/sitemap.xml', origin).href}\n`;
}

export function sitemapXml(origin: string, paths: ReadonlyArray<string>): string {
  const entries = paths.map((path) => `  <url><loc>${new URL(path, origin).href}</loc></url>\n`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('')}</urlset>\n`;
}

export type LlmsGuide = {
  details: string;
  pages: ReadonlyArray<LlmsPage>;
  pagesTitle: string;
  summary: string;
  title: string;
};

type LlmsPage = { description: string; path: string; title: string };
