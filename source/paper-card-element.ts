import { PaperCardTag } from '#source/paper-card-tag';

export enum PaperCardElement {
  BUTTON = 'button',
  DIV = 'div',
}

export function paperCardTags(element: PaperCardElement): PaperCardTags {
  switch (element) {
    case PaperCardElement.BUTTON:
      return {
        block: PaperCardTag.SPAN,
        caption: PaperCardTag.SPAN,
        card: PaperCardTag.BUTTON,
        type: PaperCardTag.BUTTON,
      };
    case PaperCardElement.DIV:
      return {
        block: PaperCardTag.DIV,
        caption: PaperCardTag.PARAGRAPH,
        card: PaperCardTag.DIV,
        type: null,
      };
  }
}

export type PaperCardTags = {
  block: PaperCardTag.DIV | PaperCardTag.SPAN;
  caption: PaperCardTag.PARAGRAPH | PaperCardTag.SPAN;
  card: PaperCardTag.BUTTON | PaperCardTag.DIV;
  type: PaperCardTag.BUTTON | null;
};
