import { InjectionToken } from '@angular/core';

/**
 * The part of the Mermaid API that {@link DaffArticleComponent} uses to render diagrams.
 */
export interface DaffArticleMermaid<TConfig extends object = Record<string, unknown>> {
  initialize(config: TConfig): void;
  render(id: string, text: string): Promise<{ svg: string }>;
}

/**
 * The options that {@link DaffArticleComponent} uses to render Mermaid diagrams.
 */
export interface DaffArticleMermaidOptions {
  /**
   * Loads Mermaid. It is only called when an article contains a diagram.
   */
  load: () => Promise<DaffArticleMermaid>;

  /**
   * Mermaid configuration that is merged over the configuration
   * that the article builds from the Daffodil theme.
   */
  config?: Record<string, unknown>;
}

/**
 * Enables Mermaid diagrams in {@link DaffArticleComponent} when provided.
 * Prefer `withMermaid` from `@daffodil/design/article/mermaid` to providing this directly.
 */
export const DAFF_ARTICLE_MERMAID_OPTIONS = new InjectionToken<DaffArticleMermaidOptions>('DAFF_ARTICLE_MERMAID_OPTIONS');
