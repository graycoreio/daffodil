import {
  daffDocsAngularComponents,
  daffDocsColorPalettes,
  daffDocsDaffodilApi,
  daffDocsMarkdown,
  daffDocsOutput,
  daffDocsPackages,
  daffDocsSource,
  daffDocsTree,
  defineDocsConfig,
  type DaffDocsOf,
} from '@daffodil/docs-compiler';
import type { DaffDocType } from '@daffodil/docs-compiler/contract';

import driverSupport from './docs/driver-support';
import llms from './docs/llms';
import daffioOgImageCard from './docs/og-card';
import {
  DAFFIO_DOCS_DESIGN_BEHAVIORS_PATH,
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
const componentsPath = DAFFIO_DOC_KIND_PATH_SEGMENT_MAP.COMPONENT;

/**
 * The docs of daff.io.
 *
 * The site is made of trees. Each tree is served at its `path`, has one navigation, and is filled by one or more sources:
 * - A source's builder reads the source and writes its docs.
 * - Its `source` is where the docs are read from.
 *
 * A builder can define more options for its own sources.
 *
 * The compiler runs every builder in one build.
 * Each builder first says what its source provides, like pages and symbols,
 * so that the docs of one tree can link to the docs of another.
 * The compiler writes the nav indexes, the search index and the list of routes
 * for all of the trees.
 */
const config = defineDocsConfig({
  outDir: 'dist/docs-assets',
  /**
   * A link that doesn't resolve to a doc fails the build.
   */
  deadLinks: 'error',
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
    card: daffioOgImageCard,
  },
  /**
   * The images of the guides are next to the guides. The build of the app copies them to its assets.
   */
  imageBases: [
    { folder: 'docs/guides', url: '/assets/docs-images/guides' },
  ],
  trees: [
    /**
     * A folder of markdown pages, ordered by its `index.json` files.
     */
    daffDocsTree({
      path: docsUrl(DAFFIO_DOC_KIND_PATH_SEGMENT_MAP.GUIDE),
      sources: [
        daffDocsMarkdown({ source: 'docs/guides' }),
      ],
    }),
    /**
     * Each package's README and `guides/` folder become pages.
     * Packages marked `"private": true` are skipped.
     */
    daffDocsTree({
      path: docsUrl(DAFFIO_DOC_KIND_PATH_SEGMENT_MAP.PACKAGE),
      sources: [
        daffDocsPackages({ source: ['libs/*', 'tools/*', '!tools/eslint', 'tools/eslint/config', '!libs/design', '!libs/storefront']}),
      ],
    }),
    /**
     * The API docs of the same packages, from the JSDoc of their entry points.
     */
    daffDocsTree({
      path: docsUrl(DAFFIO_DOC_KIND_PATH_SEGMENT_MAP.API),
      title: 'API',
      sources: [
        // the API docs only cover libs, a package in tools/* would get API pages
        daffDocsDaffodilApi({
          // the types of the platforms' APIs get no pages
          source: ['libs/*', '!libs/design', '!libs/storefront', '!libs/platform-types-*'],
        }),
      ],
    }),
    /**
     * A component library is one tree: daffio's overview page, the library's guides and one page per component,
     * in one navigation. The guides' `index.json` orders it.
     *
     * Each component page embeds the examples it shows and the API docs of its component.
     * The builder reads the API docs of the source itself.
     * The examples are read from the folder next to the source
     * that has the same name with `-examples` added, like `libs/design-examples`.
     * Each group is a nav folder, with the components whose folders its `source` matches.
     */
    daffDocsTree({
      path: designUrl,
      pages: [{ id: 'overview', title: 'Overview', path: designUrl }],
      sources: [
        daffDocsMarkdown({ source: 'libs/design/guides' }),
        daffDocsAngularComponents({
          source: 'libs/design',
          groups: [
            { title: 'Components', path: componentsPath, source: '*' },
            { title: 'Behaviors', path: DAFFIO_DOCS_DESIGN_BEHAVIORS_PATH, source: 'src/core/*' },
          ],
        }),
      ],
    }),
    daffDocsTree({
      path: storefrontUrl,
      pages: [{ id: 'overview', title: 'Overview', path: storefrontUrl }],
      sources: [
        daffDocsMarkdown({ source: 'libs/storefront/guides' }),
        daffDocsAngularComponents({
          source: 'libs/storefront',
          groups: [
            { title: 'Components', path: componentsPath, source: '*' },
          ],
        }),
      ],
    }),
  ],
  outputs: [
    /**
     * The table of which drivers each package supports.
     * This is the only builder that is specific to Daffodil, so it lives in daffio.
     */
    daffDocsOutput(docsUrl('driver-support.json'), daffDocsSource(driverSupport, { source: 'libs/*' })),
    /**
     * The color palettes of the design library, from its Sass maps documented with `@group color-palettes`.
     */
    daffDocsOutput('/sassdoc/color-palettes.json', daffDocsColorPalettes({ source: 'libs/design/scss' })),
    /**
     * A short description of the site for AI assistants, from a text file.
     * The file links to docs by their source files, and the compiler resolves the links like those of the docs.
     * The app serves it at `/llms.txt`.
     */
    daffDocsOutput('/llms.txt', daffDocsSource(llms, { source: 'apps/daffio/docs/llms/llms.txt', siteUrl: 'https://www.daff.io' })),
  ],
});

export default config;

/**
 * A doc that daff.io renders as a page.
 * These are the docs that the docs config writes that have a `type`.
 */
export type DaffioDocsDoc = Extract<DaffDocsOf<typeof config>, { type: DaffDocType }>;

/**
 * The doc that daff.io renders for each doc type.
 */
export type DaffioDocsDocByType = {
  [K in DaffDocType]: Extract<DaffioDocsDoc, { type: K }>;
};
