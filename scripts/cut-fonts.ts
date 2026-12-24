import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';
import fontAxes from '#source/font-axes.json' with { type: 'json' };
import { fontCharacters } from '#source/font-characters';

const FONT_FOLDER = 'src/assets/fonts';
const FRAUNCES_ADDRESS = import.meta
  .resolve('@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2');
const GEIST_ADDRESS = import.meta
  .resolve('@fontsource-variable/geist/files/geist-latin-wght-normal.woff2');
const LICENSE_ADDRESS_NAME_ID = 14;
const LICENSE_TEXT_NAME_ID = 13;
const STYLES = readFileSync('src/styles/fonts.css', 'utf8');
const cutFonts = [
  { address: FRAUNCES_ADDRESS, axes: fontAxes.frauncesPrices, fileName: 'fraunces-prices.woff2' },
  { address: FRAUNCES_ADDRESS, axes: fontAxes.frauncesTitles, fileName: 'fraunces-titles.woff2' },
  { address: GEIST_ADDRESS, axes: fontAxes.geistText, fileName: 'geist-text.woff2' },
] as const;

for (const { address, axes, fileName } of cutFonts) {
  const font = await subsetFont(
    readFileSync(fileURLToPath(address)),
    [...fontCharacters(STYLES, fileName)].join(''),
    {
      preserveNameIds: [LICENSE_TEXT_NAME_ID, LICENSE_ADDRESS_NAME_ID],
      targetFormat: 'woff2',
      variationAxes: axes,
    },
  );
  writeFileSync(`${FONT_FOLDER}/${fileName}`, font);
}
