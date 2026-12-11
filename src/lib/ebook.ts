export type ArtKey =
  | "santa"
  | "reindeer"
  | "sleigh"
  | "tree"
  | "gingerbread"
  | "snowman"
  | "cocoa"
  | "stocking"
  | "wreath"
  | "ornament";

export type PreviewPage = {
  art: ArtKey;
  title: string;
  image: string;
  colorImage: string;
};

export const ebook = {
  title: "Natal Colorido",
  subtitle: "E-book de colorir",
  compareAtLabel: "R$ 19,90",
  priceLabel: "R$ 14,97",
  scarcityLabel: "R$ 14,97 até 24 de dezembro. A partir do dia 25, o preço é R$ 19,90.",
  checkoutUrl: "https://pay.kiwify.com.br/",
  pageCount: null as number | null,
  ageRange: "Crianças até 12 anos",
  printSize: null as string | null,
  paymentMethods: null as string | null,
  accessPeriod: null as string | null,
  deliveryMethod: null as string | null,
};

export const characters = [
  { art: "santa" as const, name: "Crispim", role: "Papai Noel" },
  { art: "reindeer" as const, name: "Rubi", role: "rena" },
  { art: "snowman" as const, name: "Algodão", role: "boneco de neve" },
];

export const previewPages: PreviewPage[] = [
  { art: "santa", title: "Crispim, o Papai Noel", image: "/pages/crispim.svg", colorImage: "/pages/crispim-color.svg" },
  { art: "sleigh", title: "Crispim e Rubi no trenó", image: "/pages/treno.svg", colorImage: "/pages/treno-color.svg" },
  { art: "reindeer", title: "Rubi, a rena", image: "/pages/rubi.svg", colorImage: "/pages/rubi-color.svg" },
  { art: "sleigh", title: "Duende com bengala doce", image: "/pages/duende.svg", colorImage: "/pages/duende-color.svg" },
  { art: "tree", title: "Rubi descendo a ladeira", image: "/pages/descida.svg", colorImage: "/pages/descida-color.svg" },
  { art: "gingerbread", title: "Presépio", image: "/pages/presepio.svg", colorImage: "/pages/presepio-color.svg" },
  { art: "snowman", title: "Algodão, o boneco de neve", image: "/pages/snowman.svg", colorImage: "/pages/snowman-color.svg" },
  { art: "cocoa", title: "Caneca de chocolate quente", image: "/pages/cocoa.svg", colorImage: "/pages/cocoa-color.svg" },
  { art: "stocking", title: "Meia de Natal", image: "/pages/stocking.svg", colorImage: "/pages/stocking-color.svg" },
  { art: "wreath", title: "Guirlanda com laço", image: "/pages/wreath.svg", colorImage: "/pages/wreath-color.svg" },
  { art: "ornament", title: "Bola de enfeite", image: "/pages/ornament.svg", colorImage: "/pages/ornament-color.svg" },
  { art: "tree", title: "Árvore com presentes", image: "/pages/tree.svg", colorImage: "/pages/tree-color.svg" },
];
