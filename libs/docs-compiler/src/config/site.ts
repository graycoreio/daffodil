import type { DaffDocsOf } from './docs-of';
import type { DaffDocsSource } from './source';
import type { DaffDocsDeadLinkPolicy } from '../model/public_api';
import type { DaffDocsOpenGraphOptions } from '../og/type';
import type { DaffDocsImageBase } from '../plugins/image-bases';
import type { DaffDocsLinkBase } from '../plugins/link-bases';

/**
 * The docs served at one URL path, with one navigation index, filled by one or more sources.
 * The docs of every source can link to the docs of any tree of the site.
 * Create one with {@link daffDocsTree}.
 *
 * @typeParam Source the type of its sources.
 */
export interface DaffDocsTree<Source extends DaffDocsSource = DaffDocsSource> {
  /**
   * The URL path that the tree is served at, such as `/docs/guides`.
   * Its files are written to the same path in `outDir`. No two trees or outputs can have the same path.
   */
  path: string;
  /**
   * The label of the tree's breadcrumb.
   * Defaults to the last segment of `path`, capitalized, such as `Guides` for `/guides`.
   */
  title?: string;
  /**
   * Pages that the site renders itself, without a doc, listed in the tree's navigation index.
   * The `index.json` files of the tree order them like its docs.
   *
   * @example The overview page of a component library
   * ```ts
   * pages: [{ id: 'overview', title: 'Overview', path: '/docs/design' }],
   * ```
   */
  pages?: Array<DaffDocsAppPage>;
  /**
   * What fills the tree. Their docs share its navigation index, in the order that its `index.json` files give.
   *
   * @example The guides and component pages of a component library
   * ```ts
   * sources: [
   *   daffDocsMarkdown({ source: 'libs/design/guides' }),
   *   daffDocsAngularComponents({ source: 'libs/design' }),
   * ],
   * ```
   */
  sources: Array<Source>;
}

/**
 * A source whose builder writes files that are not pages, such as a JSON file that a site reads, at a path of its own.
 * Create one with {@link daffDocsOutput}.
 *
 * @typeParam Source the type of its source.
 */
export type DaffDocsOutput<Source extends DaffDocsSource = DaffDocsSource> = Source & {
  /**
   * The URL path that the builder writes to, such as `/docs/driver-support.json`.
   * No two trees or outputs can have the same path.
   */
  path: string;
};

/**
 * A docs config made of trees.
 *
 * @typeParam Tree the type of its trees, which {@link DaffDocsOf} reads the builders from.
 * @typeParam Output the type of its outputs, likewise.
 */
export interface DaffDocsSiteConfig<
  Tree extends DaffDocsTree = DaffDocsTree,
  Output extends DaffDocsOutput = DaffDocsOutput,
> {
  /**
   * The folder that all other paths are relative to.
   * Defaults to the nearest folder above the config file that has an `nx.json` or a `.git`.
   */
  root?: string;
  /**
   * Where the docs are written, relative to `root`.
   */
  outDir: string;
  /**
   * The trees of the site. Each is served at its own path, with its own navigation index.
   */
  trees: Array<Tree>;
  /**
   * The sources whose builders write files that are not pages, each at its own path.
   */
  outputs?: Array<Output>;
  /**
   * What to do with a link that doesn't resolve to a doc. Defaults to `warn`.
   */
  deadLinks?: DaffDocsDeadLinkPolicy;
  /**
   * The sites that root-relative links in some source files point at, such as files copied from another site's docs.
   * A link that no doc resolves, in a file that a base's `files` glob matches,
   * goes to the `url` of the first such base.
   *
   * @example Generated files with links to another site
   * ```ts
   * linkBases: [{ files: 'src/generated/*.ts', url: 'https://example.com' }],
   * ```
   */
  linkBases?: Array<DaffDocsLinkBase>;
  /**
   * The folders of WebP images that the site serves, and the URL of each.
   * An image in markdown that is written as the path of a file in a `folder`, relative to `root` and with a leading slash,
   * is served from the folder's `url` and is written with its width and height. The build fails for a file that is not a WebP.
   *
   * @example Images that the site serves at `/assets/docs`
   * ```ts
   * imageBases: [{ folder: 'src/assets/docs', url: '/assets/docs' }],
   * ```
   */
  imageBases?: Array<DaffDocsImageBase>;
  /**
   * Renders an Open Graph image for the pages after the build. Left out, no images are rendered.
   */
  openGraph?: DaffDocsOpenGraphOptions;
  /**
   * The file that the URL path of every page is written to, relative to `outDir`.
   * Defaults to `docs/renderableRoutes.txt`.
   */
  routesFile?: string;
}

/**
 * A page that the site renders itself, without a doc, that the navigation index of a tree lists.
 */
export interface DaffDocsAppPage {
  /**
   * The id of the page in the navigation index, which `index.json` files order it by, such as `overview`.
   */
  id: string;
  /**
   * The title of the page in the navigation index.
   */
  title: string;
  /**
   * The URL path of the page, with a leading slash, such as `/docs/design`.
   */
  path: string;
}

/**
 * Types a docs config made of trees.
 * It keeps the builders of the sources in the type of the config, so that {@link DaffDocsOf} can tell which docs it writes.
 * Only the types of the trees and outputs are inferred, so every key written in the config shows its docs.
 */
export const defineDocsConfig = <Tree extends DaffDocsTree, Output extends DaffDocsOutput = never>(
  config: DaffDocsSiteConfig<Tree, Output>,
): DaffDocsSiteConfig<Tree, Output> => config;

/**
 * Creates a tree. Only the type of its sources is inferred, so the keys written in the tree show their docs.
 */
export const daffDocsTree = <Source extends DaffDocsSource>(tree: DaffDocsTree<Source>): DaffDocsTree<Source> => tree;

/**
 * Creates an output from a source, at the path that its builder writes to.
 */
export const daffDocsOutput = <Source extends DaffDocsSource>(path: string, source: Source): DaffDocsOutput<Source> => ({ ...source, path });
