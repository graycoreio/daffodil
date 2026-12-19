import * as fs from 'node:fs';
import * as path from 'node:path';
import satori, { Font } from 'satori';
import sharp from 'sharp';

import {
  DAFF_DOCS_OG_IMAGE_HEIGHT,
  DAFF_DOCS_OG_IMAGE_WIDTH,
} from '../contract';
import {
  DaffDocsOpenGraphFont,
  DaffOgImageCard,
  DaffOgImageTemplate,
} from './type';

/**
 * The WebP quality of the images, from 1 to 100. It is high because the cards are mostly text, and compression shows at the edges of text.
 */
export const OG_IMAGE_QUALITY = 90;

/**
 * Renders Open Graph images in two steps: the SVG of a card, which is quick and runs on the main thread,
 * then the WebP image of the SVG, which is slow and runs on the thread pool of Node.js.
 * The SVG has the text as paths and the logo inline, so it is all that the image depends on.
 */
export interface DaffOgImageRenderer {
  svg: (card: DaffOgImageCard) => Promise<string>;
  encode: (svg: string) => Promise<Buffer>;
}

/**
 * What a renderer needs. Paths are relative to `root`.
 */
export interface DaffOgImageRendererOptions {
  root: string;
  fonts: Array<DaffDocsOpenGraphFont>;
  logo?: string;
  template: DaffOgImageTemplate;
}

/**
 * The logo is often written to be inlined in a page, so it has no namespace.
 * As a standalone image it needs one.
 */
const standaloneSvg = (svg: string): string => svg.includes('xmlns=')
  ? svg
  : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');

/**
 * Creates a renderer that loads the fonts and the logo once.
 */
export const createOgImageRenderer = (options: DaffOgImageRendererOptions): DaffOgImageRenderer => {
  if (!options.fonts.length) {
    throw new Error('The Open Graph images need at least one font');
  }
  const fonts: Font[] = options.fonts.map((font) => ({
    name: font.name,
    data: fs.readFileSync(path.resolve(options.root, font.file)),
    weight: font.weight ?? 400,
    style: font.style ?? 'normal',
  }));
  const logo = options.logo
    ? `data:image/svg+xml;base64,${Buffer.from(standaloneSvg(fs.readFileSync(path.resolve(options.root, options.logo), 'utf8'))).toString('base64')}`
    : undefined;
  const assets = {
    logo,
    fonts: options.fonts.map((font) => font.name),
    width: DAFF_DOCS_OG_IMAGE_WIDTH,
    height: DAFF_DOCS_OG_IMAGE_HEIGHT,
  };

  return {
    // satori turns text into paths, so the image doesn't depend on the system's fonts.
    svg: (card) => satori(<any>options.template(card, assets), {
      width: DAFF_DOCS_OG_IMAGE_WIDTH,
      height: DAFF_DOCS_OG_IMAGE_HEIGHT,
      fonts,
    }),
    encode: (svg) => sharp(Buffer.from(svg)).webp({ quality: OG_IMAGE_QUALITY }).toBuffer(),
  };
};
