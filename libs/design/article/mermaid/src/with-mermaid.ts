import {
  DAFF_ARTICLE_MERMAID_OPTIONS,
  DaffArticleFeature,
  DaffArticleMermaidOptions,
  ɵmakeDaffArticleFeature,
} from '@daffodil/design/article';

/**
 * Renders `mermaid` code blocks in a {@link DaffArticleComponent} as diagrams.
 * Requires the `mermaid` package in your application.
 *
 * Diagrams use the colors and font of the Daffodil theme.
 * Mermaid is only loaded when an article contains a diagram.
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
export const withMermaid = (): DaffArticleFeature => ɵmakeDaffArticleFeature('mermaid', [
  {
    provide: DAFF_ARTICLE_MERMAID_OPTIONS,
    useValue: <DaffArticleMermaidOptions>{
      load: () => import('mermaid').then((m) => m.default),
    },
  },
]);
