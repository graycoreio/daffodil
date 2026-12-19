import type { DaffDocsBuilder } from './builder';
import type { DaffDocsAngularComponentsOptions } from '../builders/angular-components/builder';
import type { DaffDocsMarkdownOptions } from '../builders/markdown/builder';
import type { DaffDocsPackagesOptions } from '../builders/packages/builder';
import type { DaffDocsApiOptions } from '../shared/api/builder';

/**
 * The keys of every source, whatever its builder.
 */
export interface DaffDocsSourceBase {
  /**
   * Where the source's docs are read from, relative to `root`.
   * A list of globs leaves out what a glob that starts with `!` matches.
   *
   * @example Every package but one
   * ```ts
   * source: ['packages/*', '!packages/internal'],
   * ```
   */
  source: string | Array<string>;
}

/**
 * One builder's part of a tree: the builder and where it reads from.
 *
 * @typeParam Builder the type of its `builder`.
 */
export interface DaffDocsSource<Builder extends string | DaffDocsBuilder<any> = string | DaffDocsBuilder<any>> extends DaffDocsSourceBase {
  /**
   * The builder that reads the source and writes its docs.
   * A built-in builder is named by its module, such as `@daffodil/docs-compiler/markdown`.
   * A builder of your own is imported, or in a JavaScript or JSON config, named by its module.
   * A name that starts with `.` is relative to the config file.
   */
  builder: Builder;
}

/**
 * A source of a tree, with the options of its builder.
 * Create one with the function of its builder, such as {@link daffDocsMarkdown}, or {@link daffDocsSource} for a builder of your own,
 * which check its options and show their docs.
 * A source written out as an object gets its builder's name and the values of its options checked, but not unknown keys.
 */
export type DaffDocsSourceConfig =
  | (DaffDocsSource<'@daffodil/docs-compiler/markdown'> & DaffDocsMarkdownOptions)
  | (DaffDocsSource<'@daffodil/docs-compiler/packages'> & DaffDocsPackagesOptions)
  | (DaffDocsSource<'@daffodil/docs-compiler/typescript-api' | '@daffodil/docs-compiler/angular-api' | '@daffodil/docs-compiler/daffodil-api'> & DaffDocsApiOptions)
  | (DaffDocsSource<'@daffodil/docs-compiler/angular-components'> & DaffDocsAngularComponentsOptions)
  | DaffDocsSource<DaffDocsBuilder<any>>;

/**
 * Creates a source with a builder of your own, whose options are checked against the builder's.
 */
export const daffDocsSource = <Options extends object, Doc>(
  builder: DaffDocsBuilder<Options, Doc>,
  options: DaffDocsSourceBase & Options,
): DaffDocsSource<DaffDocsBuilder<Options, Doc>> & Options => ({ ...options, builder });

/**
 * Creates a source of markdown pages, such as `docs/guides`, with the `@daffodil/docs-compiler/markdown` builder.
 */
export const daffDocsMarkdown = (options: DaffDocsSourceBase & DaffDocsMarkdownOptions): DaffDocsSource<'@daffodil/docs-compiler/markdown'> & DaffDocsMarkdownOptions =>
  ({ ...options, builder: '@daffodil/docs-compiler/markdown' });

/**
 * Creates a source of the README and `guides/` folder of each package, with the `@daffodil/docs-compiler/packages` builder.
 */
export const daffDocsPackages = (options: DaffDocsSourceBase & DaffDocsPackagesOptions): DaffDocsSource<'@daffodil/docs-compiler/packages'> & DaffDocsPackagesOptions =>
  ({ ...options, builder: '@daffodil/docs-compiler/packages' });

/**
 * Creates a source of the API docs of TypeScript packages, with the `@daffodil/docs-compiler/typescript-api` builder.
 */
export const daffDocsTypeScriptApi = (options: DaffDocsSourceBase & DaffDocsApiOptions): DaffDocsSource<'@daffodil/docs-compiler/typescript-api'> & DaffDocsApiOptions =>
  ({ ...options, builder: '@daffodil/docs-compiler/typescript-api' });

/**
 * Creates a source of the API docs of Angular packages, with the `@daffodil/docs-compiler/angular-api` builder.
 */
export const daffDocsAngularApi = (options: DaffDocsSourceBase & DaffDocsApiOptions): DaffDocsSource<'@daffodil/docs-compiler/angular-api'> & DaffDocsApiOptions =>
  ({ ...options, builder: '@daffodil/docs-compiler/angular-api' });

/**
 * Creates a source of the API docs of Daffodil packages, with the `@daffodil/docs-compiler/daffodil-api` builder.
 */
export const daffDocsDaffodilApi = (options: DaffDocsSourceBase & DaffDocsApiOptions): DaffDocsSource<'@daffodil/docs-compiler/daffodil-api'> & DaffDocsApiOptions =>
  ({ ...options, builder: '@daffodil/docs-compiler/daffodil-api' });

/**
 * Creates a source of one page per component README of an Angular component library,
 * with the `@daffodil/docs-compiler/angular-components` builder.
 */
export const daffDocsAngularComponents = (
  options: DaffDocsSourceBase & DaffDocsAngularComponentsOptions,
): DaffDocsSource<'@daffodil/docs-compiler/angular-components'> & DaffDocsAngularComponentsOptions =>
  ({ ...options, builder: '@daffodil/docs-compiler/angular-components' });
