import type { DaffDocsBuilder } from './builder';
import type { DaffDocsSiteConfig } from './site';
import type { daffDocsAngularApiBuilder } from '../builders/angular-api/builder';
import type { daffDocsAngularComponentsBuilder } from '../builders/angular-components/builder';
import type { daffDocsDaffodilApiBuilder } from '../builders/daffodil-api/builder';
import type { daffDocsMarkdownBuilder } from '../builders/markdown/builder';
import type { daffDocsPackagesBuilder } from '../builders/packages/builder';
import type { daffDocsTypeScriptApiBuilder } from '../builders/typescript-api/builder';

/**
 * The built-in builders, by the name that a source gives as its `builder`.
 */
interface DaffDocsBuiltInBuilders {
  '@daffodil/docs-compiler/markdown': typeof daffDocsMarkdownBuilder;
  '@daffodil/docs-compiler/packages': typeof daffDocsPackagesBuilder;
  '@daffodil/docs-compiler/typescript-api': typeof daffDocsTypeScriptApiBuilder;
  '@daffodil/docs-compiler/angular-api': typeof daffDocsAngularApiBuilder;
  '@daffodil/docs-compiler/daffodil-api': typeof daffDocsDaffodilApiBuilder;
  '@daffodil/docs-compiler/angular-components': typeof daffDocsAngularComponentsBuilder;
}

/**
 * The docs that a source's `builder` writes. A builder that a source names by its module, other than a built-in, writes none that are known.
 */
type DaffDocsOfBuilder<Builder> = Builder extends unknown
  ? (Builder extends keyof DaffDocsBuiltInBuilders ? DaffDocsBuiltInBuilders[Builder] : Builder) extends DaffDocsBuilder<any, infer Doc>
    ? unknown extends Doc ? never : Doc
    : never
  : never;

/**
 * The docs that a config writes: the union of the docs of the builders of its sources and outputs.
 * A site that renders the docs uses it to type the files it reads.
 *
 * Only the builders that the config's type knows count, so create the config with {@link defineDocsConfig}.
 * A builder that a source names by its module, other than a built-in, and a builder without a `Doc` type parameter add nothing.
 *
 * @example The docs of a site
 * ```ts
 * import type config from './docs.config';
 *
 * type Doc = DaffDocsOf<typeof config>;
 * ```
 */
export type DaffDocsOf<Config extends Pick<DaffDocsSiteConfig, 'trees' | 'outputs'>> = DaffDocsOfBuilder<
  | Config['trees'][number]['sources'][number]['builder']
  | NonNullable<Config['outputs']>[number]['builder']
>;
