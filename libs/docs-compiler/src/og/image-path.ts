import {
  type DaffBaseDoc,
  DaffDocKind,
} from '../contract';

/**
 * The folder of the Open Graph images, relative to the output folder.
 */
export const OG_IMAGE_FOLDER = 'og';

/**
 * The kinds of pages that get their own image. A page without a kind gets one too.
 */
const OG_IMAGE_KINDS: ReadonlyArray<DaffDocKind> = [
  DaffDocKind.GUIDE,
  DaffDocKind.PACKAGE,
  DaffDocKind.COMPONENT,
];

/**
 * Returns the path of a page's own Open Graph image, relative to the output folder, or `undefined` for a page without one.
 * The image mirrors the URL path of the page, so `/handbook/intro` has `og/handbook/intro.webp`.
 * A page's path has at least two segments, its section's and its own, so no page's image is the default image.
 */
export const ogImagePath = (page: Pick<DaffBaseDoc, 'kind' | 'path' | 'title'>): string | undefined =>
  page.title && (!page.kind || OG_IMAGE_KINDS.includes(page.kind)) ? `${OG_IMAGE_FOLDER}${page.path}.webp` : undefined;
