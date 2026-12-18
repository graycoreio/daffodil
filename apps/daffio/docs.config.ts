import { defineDocsConfig } from '@daffodil/docs-compiler';
import { DaffDocKind } from '@daffodil/docs-compiler/contract';
import { daffDocsDaffodilApiRoles } from '@daffodil/docs-compiler/daffodil-api';

import driverSupport from './docs/driver-support';
import {
  DAFFIO_DOCS_DESIGN_PATH,
  DAFFIO_DOCS_PATH,
  DAFFIO_DOCS_STOREFRONT_PATH,
  DAFFIO_DOC_KIND_PATH_SEGMENT_MAP,
} from './docs/paths';

/**
 * The URL of the docs at the given path segments below {@link DAFFIO_DOCS_PATH}.
 */
const docsUrl = (...segments: Array<string>): string => `/${[DAFFIO_DOCS_PATH, ...segments].join('/')}`;

const designUrl = docsUrl(DAFFIO_DOCS_DESIGN_PATH);
const storefrontUrl = docsUrl(DAFFIO_DOCS_STOREFRONT_PATH);
const componentsPath = DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.COMPONENT];

/**
 * The docs of daff.io.
 *
 * Every section has the same three keys:
 * - `builder` is the module that reads the sources and writes the docs.
 * - `source` is where the docs are read from.
 * - `path` is the URL they are served at.
 *
 * A builder can define more options for its own sections.
 * The `kind` of the markdown, packages and angular sections is written on their pages and search entries.
 *
 * The compiler runs every builder in one build.
 * Each builder first says what its section provides, like pages and symbols,
 * so that the docs of one section can link to the docs of another.
 * The compiler writes the nav indexes, the search index and the list of routes
 * for all of the sections.
 */
export default defineDocsConfig({
  outDir: 'dist/docs-assets',
  /**
   * The Open Graph images of the pages, rendered by `daff-docs-compiler build` after the docs.
   * The card is daff.io's own design, in `docs/og-card.ts`.
   */
  openGraph: {
    title: 'Daffodil',
    description: 'A frontend toolkit for ecommerce',
    logo: 'libs/branding/src/assets/daff-flower.svg',
    fonts: [
      { name: 'Noto Sans', file: 'node_modules/@fontsource/noto-sans/files/noto-sans-latin-700-normal.woff', weight: 700 },
      { name: 'Noto Sans Mono', file: 'node_modules/@fontsource/noto-sans-mono/files/noto-sans-mono-latin-400-normal.woff', weight: 400 },
    ],
    card: './docs/og-card',
  },
  /**
   * The Shopify types are generated from Shopify's schema, whose descriptions link to shopify.dev from its root.
   */
  linkBases: [
    { files: 'libs/driver/shopify/src/codegen/generated-shopify-types.ts', url: 'https://shopify.dev' },
  ],
  /**
   * The overview pages of design and storefront are daffio's own pages, not docs.
   * They are listed first in the nav of their library by its guides' `index.json`.
   */
  appPages: {
    [designUrl]: [
      { id: 'overview', title: 'Overview', path: designUrl },
    ],
    [storefrontUrl]: [
      { id: 'overview', title: 'Overview', path: storefrontUrl },
    ],
  },
  sections: [
    /**
     * A folder of markdown pages, ordered by its `index.json` files.
     */
    {
      builder: '@daffodil/docs-compiler/markdown',
      source: 'docs/guides',
      path: docsUrl(DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.GUIDE]),
      kind: 'GUIDE',
    },
    {
      builder: '@daffodil/docs-compiler/markdown',
      source: 'docs/explanations',
      path: docsUrl(DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.EXPLANATION]),
      kind: 'EXPLANATION',
    },
    /**
     * Each package's README and `guides/` folder become pages.
     * Packages marked `"private": true` are skipped.
     */
    {
      builder: '@daffodil/docs-compiler/packages',
      source: ['libs/*', 'tools/*', '!libs/design', '!libs/storefront'],
      path: docsUrl(DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.PACKAGE]),
      kind: 'PACKAGE',
    },
    /**
     * The API docs of the same packages, from the JSDoc of their entry points.
     */
    {
      builder: '@daffodil/docs-compiler/daffodil-api',
      // the API docs only cover libs, a package in tools/* would get API pages
      source: ['libs/*', '!libs/design', '!libs/storefront'],
      path: docsUrl(DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.API]),
      title: 'API',
    },
    /**
     * The guides of the component libraries. They share the path, and so the nav, of the library's component pages,
     * and their `index.json` orders that nav.
     */
    {
      builder: '@daffodil/docs-compiler/markdown',
      source: 'libs/design/guides',
      path: designUrl,
      kind: 'PACKAGE',
    },
    /**
     * One page per component README.
     * Each page embeds the examples it shows and the API docs of its component.
     * The builder reads the API docs of the source itself.
     * The examples are read from the folder next to the source
     * that has the same name with `-examples` added, like `libs/design-examples`.
     * Each group is a nav folder, with the components whose folders its `source` matches.
     */
    {
      builder: '@daffodil/docs-compiler/angular-components',
      roles: daffDocsDaffodilApiRoles,
      source: 'libs/design',
      path: designUrl,
      kind: 'COMPONENT',
      groups: [
        { title: 'Components', path: componentsPath, source: '*' },
        { title: 'Behaviors', path: 'behaviors', source: 'src/core/*' },
      ],
    },
    {
      builder: '@daffodil/docs-compiler/markdown',
      source: 'libs/storefront/guides',
      path: storefrontUrl,
      kind: 'PACKAGE',
    },
    {
      builder: '@daffodil/docs-compiler/angular-components',
      roles: daffDocsDaffodilApiRoles,
      source: 'libs/storefront',
      path: storefrontUrl,
      kind: 'COMPONENT',
      groups: [
        { title: 'Components', path: componentsPath, source: '*' },
      ],
    },
    /**
     * The table of which drivers each package supports.
     * This is the only builder that is specific to Daffodil, so it lives in daffio.
     * It is imported rather than named by its module, so that `DaffDocsOf` has its file.
     */
    {
      builder: driverSupport,
      source: 'libs/*',
      path: docsUrl('driver-support.json'),
    },
  ],
});
