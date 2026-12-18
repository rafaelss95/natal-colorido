import { artUrl } from '#build/book-assets';
import { pageFooterHtml } from '#build/book-sheets';
import { htmlDocument, styleSheet } from '#build/html-document';
import { escapeHtml } from '#build/html-text';
import { qrCodeSvg } from '#build/qr-code';
import { bookCopy } from '#source/copy';
import { FREE_SAMPLE_DRAWING, freeSampleAddress, freeSampleLink } from '#source/free-sample';
import { gameDrawings } from '#source/game-drawings';

export function freeSampleDocument(artFolder: string): string {
  return htmlDocument({
    body: freeSampleSheet(artFolder),
    styles: [styleSheet('book.css'), styleSheet('free-sample.css')],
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
  const lead = escapeHtml(bookCopy.text.freeSampleInvite);
  return `<section class="sheet page coloring-page"><div class="art-frame"><img alt="" src="${artUrl({ artFolder }, id)}"></div>${footer}<a class="free-sample-invite" href="${escapeHtml(freeSampleLink)}">${qrCodeSvg(freeSampleLink)}<span class="free-sample-text"><span class="free-sample-lead">${lead}</span><span class="free-sample-address">${escapeHtml(freeSampleAddress)}</span></span></a></section>`;
}
