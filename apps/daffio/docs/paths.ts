// The URL layout of daff.io's docs. The app and the builders in this folder import it,
// so this file imports only the contract: no Node.js modules and no Angular.

import { DaffDocKind } from '@daffodil/docs-compiler/contract';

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
 * The path segment, below {@link DAFFIO_DOCS_PATH}, of the docs of each kind, such as `guides` for the guides.
 * The component pages are at `components` below the design and storefront paths.
 */
export const DAFFIO_DOC_KIND_PATH_SEGMENT_MAP = <const>{
  [DaffDocKind.GUIDE]: 'guides',
  [DaffDocKind.EXPLANATION]: 'explanations',
  [DaffDocKind.PACKAGE]: 'packages',
  [DaffDocKind.API]: 'api',
  [DaffDocKind.EXAMPLE]: 'examples',
  [DaffDocKind.COMPONENT]: 'components',
};
