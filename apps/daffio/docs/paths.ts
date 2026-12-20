// The URL layout of daff.io's docs.
// It imports nothing, so that code that runs in Node.js can import it too.

/**
 * The path segment, both for the files of the docs and for routing, under which daff.io's docs are.
 */
export const DAFFIO_DOCS_PATH = 'docs';

/**
 * The path segment, below {@link DAFFIO_DOCS_PATH}, of the design docs.
 */
export const DAFFIO_DOCS_DESIGN_PATH = 'design';

/**
 * The path segment, below {@link DAFFIO_DOCS_PATH}, of the storefront docs.
 */
export const DAFFIO_DOCS_STOREFRONT_PATH = 'storefront';

/**
 * The path segment, below {@link DAFFIO_DOCS_DESIGN_PATH}, of the behavior pages.
 */
export const DAFFIO_DOCS_DESIGN_BEHAVIORS_PATH = 'behaviors';

/**
 * The path segment, below {@link DAFFIO_DOCS_PATH}, of each kind of docs, such as `guides` for the guides.
 * The component pages are at `components` below the design and storefront paths.
 */
export const DAFFIO_DOC_KIND_PATH_SEGMENT_MAP = <const>{
  GUIDE: 'guides',
  PACKAGE: 'packages',
  API: 'api',
  EXAMPLE: 'examples',
  COMPONENT: 'components',
};
