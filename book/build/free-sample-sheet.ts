import { artUrl } from '#build/book-assets';
import { pageFooterHtml } from '#build/book-sheets';
import { htmlDocument, styleSheet } from '#build/html-document';
import { siteInviteHtml } from '#build/site-invite';
import { bookCopy } from '#source/copy';
import { MissingDrawingError } from '#source/errors/missing-drawing-error';
import { freeSample } from '#source/free-sample';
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
  const drawingIndex = gameDrawings.findIndex(({ id }) => id === freeSample.drawing);
  const drawing = gameDrawings[drawingIndex];
  if (drawing == null) {
    throw new MissingDrawingError(freeSample.drawing);
  }
  const { id, level, title } = drawing;
  const footer = pageFooterHtml({ level, number: drawingIndex + 1, title });
  const invite = siteInviteHtml({
    lead: bookCopy.text.freeSampleInviteLead,
    source: PrintedSource.FREE_SAMPLE,
    text: bookCopy.text.freeSampleInviteText,
  });
  return `<section class="sheet page coloring-page free-sample-page"><div class="art-frame"><img alt="" class="art-frame-image" src="${artUrl({ artFolder }, id)}"></div>${footer}${invite}</section>`;
}
