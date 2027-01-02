import type { DaffDocsBuilder } from './builder';
import { daffDocsAngularApiBuilder } from '../builders/angular-api/builder';
import {
  daffDocsAngularComponentsBuilder,
  type DaffDocsAngularComponentsOptions,
} from '../builders/angular-components/builder';
import { daffDocsColorPalettesBuilder } from '../builders/color-palettes/builder';
import { daffDocsDaffodilApiBuilder } from '../builders/daffodil-api/builder';
import { daffDocsMarkdownBuilder } from '../builders/markdown/builder';
import { daffDocsPackagesBuilder } from '../builders/packages/builder';
import { daffDocsTypeScriptApiBuilder } from '../builders/typescript-api/builder';
import type { DaffDocsApiOptions } from '../shared/api/builder';

/**
 * The keys of every source, whatever its builder.
 */
export interface DaffDocsSourceBase {
  /**
   * Where the source's docs are read from, relative to `root`.
   * A list of globs leaves out what a glob that starts with `!` matches. The last glob that matches a folder decides.
   *
   * @example Every package but one
   * ```ts
   * source: ['packages/*', '!packages/internal'],
   * ```
   */
  source: string | Array<string>;
}

/**
 * One builder's part of a tree: the builder, where it reads from, and the builder's options.
 * Create one with the function of its builder, such as {@link daffDocsMarkdown}, or {@link daffDocsSource} for a builder of your own,
 * which check its options and show their docs.
 *
 * @typeParam Builder the type of its `builder`.
 */
export interface DaffDocsSource<Builder extends DaffDocsBuilder<any> = DaffDocsBuilder<any>> extends DaffDocsSourceBase {
  /**
   * The builder that reads the source and writes its docs.
   */
  builder: Builder;
}

/**
 * Creates a source with a builder of your own, whose options are checked against the builder's.
 */
export const daffDocsSource = <Options extends object, Doc>(
  builder: DaffDocsBuilder<Options, Doc>,
  options: DaffDocsSourceBase & Options,
): DaffDocsSource<DaffDocsBuilder<Options, Doc>> & Options => ({ ...options, builder });

/**
 * Creates a source of markdown pages, such as `docs/guides`, with the {@link daffDocsMarkdownBuilder}.
 */
export const daffDocsMarkdown = (options: DaffDocsSourceBase) =>
  daffDocsSource(daffDocsMarkdownBuilder, options);

/**
 * Creates a source of the README and `guides/` folder of each package, with the {@link daffDocsPackagesBuilder}.
 */
export const daffDocsPackages = (options: DaffDocsSourceBase) =>
  daffDocsSource(daffDocsPackagesBuilder, options);

/**
 * Creates a source of the API docs of TypeScript packages, with the {@link daffDocsTypeScriptApiBuilder}.
 */
export const daffDocsTypeScriptApi = (options: DaffDocsSourceBase & DaffDocsApiOptions) =>
  daffDocsSource(daffDocsTypeScriptApiBuilder, options);

/**
 * Creates a source of the API docs of Angular packages, with the {@link daffDocsAngularApiBuilder}.
 */
export const daffDocsAngularApi = (options: DaffDocsSourceBase & DaffDocsApiOptions) =>
  daffDocsSource(daffDocsAngularApiBuilder, options);

/**
 * Creates a source of the API docs of Daffodil packages, with the {@link daffDocsDaffodilApiBuilder}.
 */
export const daffDocsDaffodilApi = (options: DaffDocsSourceBase & DaffDocsApiOptions) =>
  daffDocsSource(daffDocsDaffodilApiBuilder, options);

/**
 * Creates a source of one page per component README of an Angular component library,
 * with the {@link daffDocsAngularComponentsBuilder}.
 */
export const daffDocsAngularComponents = (options: DaffDocsSourceBase & DaffDocsAngularComponentsOptions) =>
  daffDocsSource(daffDocsAngularComponentsBuilder, options);

/**
 * Creates a source of the color palettes of a folder of `.scss` files, with the {@link daffDocsColorPalettesBuilder}.
 * Use it as an output, whose path is the path of the JSON file it writes.
 */
export const daffDocsColorPalettes = (options: DaffDocsSourceBase) =>
  daffDocsSource(daffDocsColorPalettesBuilder, options);
