import { Resvg } from '@resvg/resvg-js';
import * as fs from 'fs';
import satori, { Font } from 'satori';

import {
  DAFF_DOCS_OG_IMAGE_HEIGHT,
  DAFF_DOCS_OG_IMAGE_WIDTH,
} from '@daffodil/docs-utils';

import {
  buildOgImageCard,
  DAFF_OG_IMAGE_FONT_FAMILY,
  DAFF_OG_IMAGE_MONO_FONT_FAMILY,
} from './card';
import { DaffOgImageCard } from './type';

/**
 * Renders Open Graph images as PNGs.
 */
export type DaffOgImageRenderer = (card: DaffOgImageCard) => Promise<Buffer>;

// satori reads WOFF but not WOFF2 or variable fonts.
const fontFile = (file: string): Buffer => fs.readFileSync(require.resolve(`@fontsource/${file}`));

/**
 * The logo is written to be inlined in a page, so it has no namespace.
 * As a standalone image it needs one.
 */
const standaloneSvg = (svg: string): string => svg.includes('xmlns=')
  ? svg
  : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');

/**
 * Creates a renderer that loads the fonts and the logo once.
 *
 * @param logoPath the path of the Daffodil logo, an SVG file.
 */
export const createOgImageRenderer = (logoPath: string): DaffOgImageRenderer => {
  const fonts: Font[] = [
    { name: DAFF_OG_IMAGE_FONT_FAMILY, data: fontFile('noto-sans/files/noto-sans-latin-700-normal.woff'), weight: 700, style: 'normal' },
    { name: DAFF_OG_IMAGE_MONO_FONT_FAMILY, data: fontFile('noto-sans-mono/files/noto-sans-mono-latin-400-normal.woff'), weight: 400, style: 'normal' },
  ];
  const logo = `data:image/svg+xml;base64,${Buffer.from(standaloneSvg(fs.readFileSync(logoPath, 'utf8'))).toString('base64')}`;

  return async (card) => {
    const svg = await satori(<any>buildOgImageCard(card, logo), {
      width: DAFF_DOCS_OG_IMAGE_WIDTH,
      height: DAFF_DOCS_OG_IMAGE_HEIGHT,
      fonts,
    });

    // satori turns text into paths, so resvg doesn't need the system's fonts, which are slow to load.
    return new Resvg(svg, { font: { loadSystemFonts: false }}).render().asPng();
  };
};
