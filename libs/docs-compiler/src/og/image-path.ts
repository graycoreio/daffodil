import {
  type DaffBaseDoc,
  daffDocsGetAssetPath,
} from '../contract';

/**
 * The folder of the Open Graph images, relative to the output folder.
 */
export const OG_IMAGE_FOLDER = 'og';

/**
 * Returns the path of a page's own Open Graph image, relative to the output folder.
 * Every page with a title has one, except API pages, which the API builders write without one.
 * A page without a title gets `undefined`, and the default image.
 * The image has the file name of the page's own file, see `daffDocsGetAssetPath`, with `.webp`,
 * so `/handbook/intro` has `og/handbook/intro.webp` and `/docs/api/cart/DaffCart` has `og/docs/api/cart/d_affc_art.webp`.
 * Two pages whose paths differ only in case have different images on case-insensitive file systems.
 * A page's path has at least two segments, its tree's and its own, so no page's image is the default image.
 */
export const ogImagePath = (page: Pick<DaffBaseDoc, 'path' | 'title'>): string | undefined =>
  page.title ? `${OG_IMAGE_FOLDER}/${daffDocsGetAssetPath(page.path).replace(/\.json$/, '.webp')}` : undefined;
