export enum PaperCardSurface {
  FRAMED = 'framed',
  FULL_BLEED = 'full-bleed',
  INSET = 'inset',
}

export function paperCardSurfaceClasses(surface: PaperCardSurface): ReadonlyArray<string> {
  switch (surface) {
    case PaperCardSurface.FRAMED: {
      return ['hover-lift', 'paper-card-framed'];
    }
    case PaperCardSurface.FULL_BLEED: {
      return ['hover-lift', 'paper-card-full-bleed'];
    }
    case PaperCardSurface.INSET: {
      return ['paper-card-full-bleed', 'paper-card-inset'];
    }
  }
}
