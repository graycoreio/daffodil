import { isPlatformBrowser } from '@angular/common';
import {
  inject,
  Injectable,
  PLATFORM_ID,
} from '@angular/core';
import { Subscription } from 'rxjs';

import {
  DaffTheme,
  DaffThemingService,
} from '@daffodil/design';

import {
  DAFF_ARTICLE_MERMAID_OPTIONS,
  DaffArticleMermaid,
} from '../mermaid';
import { daffArticleMermaidThemeConfig } from '../theme';

interface DiagramEntry {
  container: HTMLElement;
  pre: HTMLPreElement;
  source: string;
}

let nextId = 0;

/**
 * Replaces Mermaid code blocks in an article with rendered diagrams.
 * It does nothing unless {@link DAFF_ARTICLE_MERMAID_OPTIONS} is provided.
 */
@Injectable()
export class DaffArticleMermaidService {
  private options = inject(DAFF_ARTICLE_MERMAID_OPTIONS, { optional: true });
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private theming = inject(DaffThemingService);

  private diagrams: Array<DiagramEntry> = [];
  private mermaid: Promise<DaffArticleMermaid> | undefined;
  private queue: Promise<void> = Promise.resolve();
  private themeSubscription: Subscription | undefined;
  private theme: DaffTheme | undefined;

  /**
   * Finds all `mermaid` code blocks and replaces them with rendered diagrams.
   * A code block whose diagram fails to render stays a code block.
   * @param hostElement - The host element to search for code blocks.
   */
  renderDiagrams(hostElement: HTMLElement): void {
    // Mermaid measures text in the DOM, so it can't render on the server.
    if (!this.options || !this.isBrowser) {
      return;
    }

    const codeBlocks = hostElement.querySelectorAll<HTMLElement>('pre:not([data-daff-mermaid-error]) > code.language-mermaid');
    if (codeBlocks.length === 0) {
      return;
    }
    const encapsulatedElements = Array.from(hostElement.querySelectorAll('.daff-ae'));

    codeBlocks.forEach((code) => {
      const pre = <HTMLPreElement>code.parentElement;

      // Skip if inside an article-encapsulated component
      if (encapsulatedElements.some(ee => ee.contains(pre))) {
        return;
      }

      // `daff-ae` keeps article styles out of the diagram's labels.
      const container = hostElement.ownerDocument.createElement('div');
      container.classList.add('daff-article-mermaid', 'daff-ae');
      pre.replaceWith(container);

      const entry = { container, pre, source: code.textContent || '' };
      this.diagrams.push(entry);
      this.draw(entry, hostElement);
    });

    this.themeSubscription ??= this.theming.getTheme().subscribe((theme) => {
      const changed = this.theme !== undefined && this.theme !== theme;
      this.theme = theme;
      if (changed) {
        // Wait for the new theme's styles to apply before reading its colors.
        setTimeout(() => this.diagrams.forEach((entry) => this.draw(entry, hostElement)));
      }
    });
  }

  /**
   * Cleanup diagram references
   */
  cleanup(): void {
    this.diagrams = [];
    this.themeSubscription?.unsubscribe();
    this.themeSubscription = undefined;
  }

  /**
   * Mermaid's configuration is global, so diagrams render one at a time.
   */
  private draw(entry: DiagramEntry, hostElement: HTMLElement): void {
    const options = this.options;
    this.queue = this.queue.then(async () => {
      if (!this.diagrams.includes(entry)) {
        return;
      }
      try {
        this.mermaid ??= options.load();
        const mermaid = await this.mermaid;
        mermaid.initialize({
          startOnLoad: false,
          ...daffArticleMermaidThemeConfig(hostElement),
          ...options.config,
        });
        const { svg } = await mermaid.render(`daff-article-mermaid-${nextId++}`, entry.source);
        if (this.diagrams.includes(entry)) {
          entry.container.innerHTML = svg;
        }
      } catch {
        this.diagrams = this.diagrams.filter((diagram) => diagram !== entry);
        entry.pre.setAttribute('data-daff-mermaid-error', '');
        entry.container.replaceWith(entry.pre);
      }
    });
  }
}
