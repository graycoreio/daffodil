import {
  EnvironmentProviders,
  makeEnvironmentProviders,
  Provider,
} from '@angular/core';

/**
 * A feature for {@link provideDaffArticle}.
 */
export interface DaffArticleFeature {
  ɵkind: string;
  ɵproviders: Array<Provider | EnvironmentProviders>;
}

/**
 * Creates an article feature for {@link provideDaffArticle}.
 * It is exported for the article's own features, such as `withMermaid`, and is not part of the public API.
 *
 * @docs-private
 */
export function ɵmakeDaffArticleFeature(
  kind: string,
  providers: Array<Provider | EnvironmentProviders>,
): DaffArticleFeature {
  return { ɵkind: kind, ɵproviders: providers };
}

/**
 * Configures optional features for every {@link DaffArticleComponent} in your application.
 *
 * @example Rendering Mermaid diagrams
 * ```ts
 * import { ApplicationConfig } from '@angular/core';
 *
 * import { provideDaffArticle } from '@daffodil/design/article';
 * import { withMermaid } from '@daffodil/design/article/mermaid';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideDaffArticle(
 *       withMermaid(),
 *     ),
 *   ],
 * };
 * ```
 */
export function provideDaffArticle(...features: Array<DaffArticleFeature>): EnvironmentProviders {
  return makeEnvironmentProviders(features.flatMap(({ ɵproviders }) => ɵproviders));
}
