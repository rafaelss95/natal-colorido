export enum PaperCardElement {
  BUTTON = 'button',
  DIV = 'div',
}

export function paperCardTags(element: PaperCardElement): PaperCardTags {
  switch (element) {
    case PaperCardElement.BUTTON: {
      return { block: 'span', caption: 'span', card: 'button', type: 'button' };
    }
    case PaperCardElement.DIV: {
      return { block: 'div', caption: 'p', card: 'div', type: null };
    }
  }
}

export type PaperCardTags = { block: string; caption: string; card: string; type: string | null };
