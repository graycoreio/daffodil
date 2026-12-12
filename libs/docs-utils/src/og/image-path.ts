import { DaffBaseDoc } from '../doc/public_api';
import { DaffDocKind } from '../kind/public_api';

/**
 * The folder, relative to the docs assets folder, that holds the Open Graph images.
 */
export const DAFF_DOCS_OG_IMAGE_PATH = 'og';

/**
 * The width of every Open Graph image, in pixels.
 */
export const DAFF_DOCS_OG_IMAGE_WIDTH = 1200;

/**
 * The height of every Open Graph image, in pixels.
 */
export const DAFF_DOCS_OG_IMAGE_HEIGHT = 630;

/**
 * The kinds of docs that get their own Open Graph image.
 * Every other page uses the default image.
 *
 * Explanations are left out because daffio has no pages for them.
 */
export const DAFF_DOCS_OG_IMAGE_KINDS: ReadonlyArray<DaffDocKind> = [
  DaffDocKind.GUIDE,
  DaffDocKind.PACKAGE,
  DaffDocKind.COMPONENT,
];

/**
 * The path, relative to the docs assets folder, of the Open Graph image for pages without their own.
 */
export const DAFF_DOCS_OG_IMAGE_DEFAULT_PATH = `${DAFF_DOCS_OG_IMAGE_PATH}/default.png`;

/**
 * Whether a doc gets its own Open Graph image.
 */
export const daffDocsHasOgImage = (doc: Pick<DaffBaseDoc, 'kind' | 'path'> | null | undefined): boolean =>
  !!doc?.path && DAFF_DOCS_OG_IMAGE_KINDS.includes(doc.kind);

/**
 * Gets the path, relative to the docs assets folder, of the Open Graph image for a doc.
 * Returns the default image's path for a doc without its own image.
 */
export const daffDocsGetOgImagePath = (doc: Pick<DaffBaseDoc, 'kind' | 'path'> | null | undefined): string =>
  daffDocsHasOgImage(doc)
    ? `${DAFF_DOCS_OG_IMAGE_PATH}/${doc.path.replace(/^\/+|\/+$/g, '')}.png`
    : DAFF_DOCS_OG_IMAGE_DEFAULT_PATH;
