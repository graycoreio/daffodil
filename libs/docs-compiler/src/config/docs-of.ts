import type { DaffDocsBuilder } from './builder';
import type { DaffDocsSiteConfig } from './site';

/**
 * The docs that a source's `builder` writes.
 */
type DaffDocsOfBuilder<Builder> = Builder extends DaffDocsBuilder<any, infer Doc>
  ? unknown extends Doc ? never : Doc
  : never;

/**
 * The docs that a config writes: the union of the docs of the builders of its sources and outputs.
 * A site that renders the docs uses it to type the files it reads.
 *
 * Only the builders that the config's type knows count, so create the config with {@link defineDocsConfig}.
 * A builder without a `Doc` type parameter adds nothing.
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
