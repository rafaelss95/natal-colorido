import { artUrl } from '#build/book-assets';
import { pageFooterHtml } from '#build/book-sheets';
import { htmlDocument, styleSheet } from '#build/html-document';
import { siteInviteHtml } from '#build/site-invite';
import { bookCopy } from '#source/copy';
import { FREE_SAMPLE_DRAWING } from '#source/free-sample';
import { gameDrawings } from '#source/game-drawings';
import { PrintedSource } from '#source/printed-link';

export function freeSampleDocument(artFolder: string): string {
  return htmlDocument({
    body: freeSampleSheet(artFolder),
    styles: [styleSheet('book.css'), styleSheet('site-invite.css')],
    title: bookCopy.text.bookName,
  });
}

export function freeSampleSheet(artFolder: string): string {
  const drawingIndex = gameDrawings.findIndex(({ id }) => id === FREE_SAMPLE_DRAWING);
  const drawing = gameDrawings[drawingIndex];
  if (drawing == null) {
    throw new Error(`Missing free sample drawing ${FREE_SAMPLE_DRAWING}`);
  }
  const { id, level, title } = drawing;
  const footer = pageFooterHtml({ level, number: drawingIndex + 1, title });
  const invite = siteInviteHtml({
    lead: bookCopy.text.freeSampleInviteLead,
    source: PrintedSource.FREE_SAMPLE,
    text: bookCopy.text.freeSampleInviteText,
  });
  return `<section class="sheet page coloring-page free-sample-page"><div class="art-frame"><img alt="" src="${artUrl({ artFolder }, id)}"></div>${footer}${invite}</section>`;
}
